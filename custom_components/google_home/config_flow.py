"""Config flow for Google Home integration."""

from __future__ import annotations

import logging
from typing import Any

try:
    import probatio as vol
except ImportError:
    import voluptuous as vol  # type: ignore[no-redef]
from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlowResult,
    ConfigSubentryFlow,
    OptionsFlow,
)
from homeassistant.core import callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import (
    BooleanSelector,
    SelectOptionDict,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
)
from homeassistant.helpers.service_info.hassio import HassioServiceInfo

from .addon_client import GoogleHomeAddonClient
from .addon_flow import AddonFlowMixin
from .api import GlocaltokensApiClient
from .const import (
    ADDON_STORE_URL,
    AUTH_METHOD_ADDON,
    AUTH_METHOD_TOKEN,
    CONF_ADDON_HOST,
    CONF_ADDON_PORT,
    CONF_ADDON_SLUG,
    CONF_AUTH_METHOD,
    CONF_EXCLUDED_SERVICES,
    CONF_IGNORE_HA_SYNCED_DEVICES,
    CONF_MASTER_TOKEN,
    CONF_MUTE_SDK_NIGHTLIGHT,
    CONF_OPERATION_MODE,
    CONF_SELECTED_HOMES,
    CONF_THIRD_PARTY_ENTITY_MODE,
    CONF_USERNAME,
    DEFAULT_ADDON_HOST,
    DEFAULT_ADDON_PORT,
    DEFAULT_IGNORE_HA_SYNCED_DEVICES,
    DEFAULT_MUTE_SDK_NIGHTLIGHT,
    DEFAULT_THIRD_PARTY_ENTITY_MODE,
    DOMAIN,
    MODE_CLOUD,
    MODE_HYBRID,
    MODE_LOCAL,
    SUBENTRY_BLUETOOTH_DEVICE,
    THIRD_PARTY_MODE_ASSISTANT_SDK,
    THIRD_PARTY_MODE_DIRECT_CLOUD,
    THIRD_PARTY_MODE_READONLY,
)
from .exceptions import AuthenticationFailed, InvalidMasterToken

_LOGGER: logging.Logger = logging.getLogger(__package__)

from .config_flow_base import BaseConfigFlow  # noqa: E402
from .options_flow import GoogleHomeOptionsFlowHandler, _async_service_options  # noqa: E402
from .reauth_flow import ReauthFlowMixin  # noqa: E402
from .subentry_flow import BluetoothDeviceSubentryFlow  # noqa: E402


class GoogleHomeFlowHandler(
    BaseConfigFlow, AddonFlowMixin, ReauthFlowMixin, domain=DOMAIN
):  # type: ignore[call-arg]
    """Handle a config flow for Google Home."""

    VERSION = 3

    @classmethod
    @callback
    def async_get_supported_subentry_types(
        cls, config_entry: ConfigEntry
    ) -> dict[str, type[ConfigSubentryFlow]]:
        """Return the subentries this integration supports."""
        return {SUBENTRY_BLUETOOTH_DEVICE: BluetoothDeviceSubentryFlow}

    def __init__(self) -> None:
        """Initialize."""
        self._username: str | None = None
        self._master_token: str | None = None
        self._addon_host: str = DEFAULT_ADDON_HOST
        self._addon_port: int = DEFAULT_ADDON_PORT
        self._addon_slug: str | None = None
        self._auth_method: str = AUTH_METHOD_TOKEN
        self._errors: dict[str, str] = {}
        self._discovered_device_name: str | None = None
        self._discovery_source: str = "manual"

    async def _async_probe_addon(self) -> tuple[str | None, dict[str, Any] | None]:
        """Probe potential Google Auth Hub add-on hosts concurrently."""
        session = async_get_clientsession(self.hass)
        client = GoogleHomeAddonClient(
            self.hass,
            default_host=self._addon_host,
            default_port=self._addon_port,
            session=session,
        )
        found_host, data = await client.async_fetch_session(
            preferred_host=self._addon_host, port=self._addon_port
        )
        if found_host and data and data.get("addon_slug"):
            self._addon_slug = str(data["addon_slug"])
        return found_host, data

    async def async_step_hassio(
        self, discovery_info: HassioServiceInfo
    ) -> ConfigFlowResult:
        """Handle Home Assistant Supervisor auto-discovery from googlehome add-on."""
        if self._async_current_entries():
            return self.async_abort(reason="already_configured")

        _LOGGER.info(
            "Supervisor auto-discovered Google Auth Hub Add-on: %s", discovery_info
        )
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()

        self._discovery_source = "hassio"
        self._auth_method = AUTH_METHOD_ADDON
        host = str(discovery_info.config.get("host", DEFAULT_ADDON_HOST))
        port = int(discovery_info.config.get("port", DEFAULT_ADDON_PORT))
        if slug := discovery_info.config.get("slug"):
            self._addon_slug = str(slug)
        return await self._async_connect_addon(host, port)

    async def async_step_zeroconf(self, discovery_info: Any) -> ConfigFlowResult:
        """Handle zeroconf discovery of Google Cast / Home devices."""
        if self._async_current_entries():
            return self.async_abort(reason="already_configured")

        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()

        for progress in self._async_in_progress(include_uninitialized=True):
            if progress.get("flow_id") != self.flow_id:
                return self.async_abort(reason="already_in_progress")

        device_name = "Google Home"
        properties = getattr(discovery_info, "properties", {})
        if isinstance(properties, dict) and "fn" in properties:
            fn_val = properties["fn"]
            if isinstance(fn_val, bytes):
                try:
                    device_name = fn_val.decode("utf-8")
                except UnicodeDecodeError:
                    pass
            elif isinstance(fn_val, str):
                device_name = fn_val

        self._discovered_device_name = device_name
        self.context["title_placeholders"] = {"name": device_name}

        found_host, _ = await self._async_probe_addon()
        if found_host:
            self._discovery_source = "zeroconf_with_addon"
            return await self._async_connect_addon(found_host, DEFAULT_ADDON_PORT)

        self._discovery_source = "zeroconf_only"
        return await self.async_step_user()

    def _async_abort_discovery_flows(self) -> None:
        """Abort stale discovery flows so manual setup always proceeds cleanly."""
        current_flow_id = self.flow_id
        for progress in self._async_in_progress(include_uninitialized=True):
            flow_id = progress.get("flow_id")
            if flow_id and flow_id != current_flow_id:
                source = progress.get("context", {}).get("source", "")
                if source in ("zeroconf", "hassio", "discovery", "ssdp", "mqtt"):
                    self.hass.config_entries.flow.async_abort(flow_id)

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Handle initial setup step with live add-on detection (Trade Republic parity)."""
        self._errors = {}
        if getattr(self, "source", "") == "user":
            self._async_abort_discovery_flows()

        if user_input is not None:
            method = user_input.get(CONF_AUTH_METHOD, AUTH_METHOD_TOKEN)
            self._auth_method = method
            if method == AUTH_METHOD_TOKEN:
                return await self.async_step_token()
            if method == AUTH_METHOD_ADDON:
                return await self.async_step_addon()

        found_host, addon_session = await self._async_probe_addon()

        if (
            user_input is None
            and not self._master_token
            and found_host
            and addon_session
            and addon_session.get("master_token")
            and addon_session.get("email")
        ):
            self._auth_method = AUTH_METHOD_ADDON
            self._addon_host = found_host
            self._username = str(addon_session.get("email"))
            self._master_token = str(addon_session.get("master_token"))
            return await self.async_step_addon_existing()

        stopped_info: dict[str, Any] | None = None
        if not found_host:
            try:
                client = GoogleHomeAddonClient(
                    self.hass, session=async_get_clientsession(self.hass)
                )
                stopped_info = await client.async_find_supervisor_addon()
                if stopped_info and stopped_info.get("slug"):
                    self._addon_slug = str(stopped_info["slug"])
            except Exception as err:
                _LOGGER.debug("Supervisor add-on check skipped: %s", err)

        is_de = str(
            getattr(getattr(self.hass, "config", None), "language", "en") or "en"
        ).startswith("de")

        if found_host:
            self._addon_host = found_host
            addon_info_hint = (
                f"✅ **Google Auth Hub Add-on erkannt** unter `{found_host}:{self._addon_port}`.\n\n"
                if is_de
                else f"✅ **Google Auth Hub Add-on detected** at `{found_host}:{self._addon_port}`.\n\n"
            )
            default_method = AUTH_METHOD_ADDON
        elif stopped_info:
            addon_info_hint = (
                "🟡 **Google Auth Hub Add-on installiert (gestoppt)** — wird bei Auswahl automatisch gestartet.\n\n"
                if is_de
                else "🟡 **Google Auth Hub Add-on installed (stopped)** — will start automatically when selected.\n\n"
            )
            default_method = AUTH_METHOD_ADDON
        else:
            addon_info_hint = (
                f"ℹ️ **Google Auth Hub Add-on nicht gefunden.**\n"
                f"Das Add-on erleichtert die 2FA-Anmeldung & Token-Verwaltung direkt in Home Assistant: "
                f"[Add-on Repository öffnen]({ADDON_STORE_URL}).\n\n"
                if is_de
                else f"ℹ️ **Google Auth Hub Add-on not found.**\n"
                f"Using the Add-on enables effortless 2FA login directly inside Home Assistant: "
                f"[Open Add-on Repository]({ADDON_STORE_URL}).\n\n"
            )
            default_method = AUTH_METHOD_TOKEN

        data_schema = vol.Schema(
            {
                vol.Required(CONF_AUTH_METHOD, default=default_method): SelectSelector(
                    SelectSelectorConfig(
                        options=[AUTH_METHOD_ADDON, AUTH_METHOD_TOKEN],
                        translation_key="auth_method",
                        mode=SelectSelectorMode.LIST,
                    )
                )
            }
        )

        discovery_intro = ""
        if self._discovery_source == "zeroconf_only":
            discovery_intro = f"🎉 Discovered **{self._discovered_device_name or 'Google Home'}** on your local network!\n\n"

        return self.async_show_form(
            step_id="user",
            data_schema=data_schema,
            errors=self._errors,
            description_placeholders={
                "discovery_intro": discovery_intro,
                "addon_info_hint": addon_info_hint,
                "setup_url": "https://accounts.google.com/EmbeddedSetup",
                "cookies_url": "https://accounts.google.com",
            },
        )

    async def async_step_token(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Handle manual Token authentication (Master Token or Web OAuth Token)."""
        self._errors = {}

        if not self._master_token:
            found_host, addon_session = await self._async_probe_addon()
            if found_host and addon_session and addon_session.get("master_token"):
                self._master_token = str(addon_session.get("master_token"))
                if not self._username and addon_session.get("email"):
                    self._username = str(addon_session.get("email"))

        data_schema = vol.Schema(
            {
                vol.Required(CONF_USERNAME, default=self._username or ""): str,
                vol.Required(CONF_MASTER_TOKEN, default=self._master_token or ""): str,
            }
        )

        if user_input is not None:
            username = user_input.get(CONF_USERNAME, "").strip()
            master_token = user_input.get(CONF_MASTER_TOKEN, "").strip()

            if not username or "@" not in username:
                self._errors["base"] = "invalid_email"
            elif not master_token:
                self._errors["base"] = "missing_credentials"
            else:
                session = async_get_clientsession(self.hass)
                client = GlocaltokensApiClient(
                    hass=self.hass,
                    session=session,
                    username=username,
                    master_token=master_token,
                )
                try:
                    if master_token.startswith("oauth2_4/") or master_token.startswith(
                        "1//"
                    ):
                        master_token = await client.exchange_web_token(master_token)
                        client.master_token = master_token
                        client._client.master_token = master_token

                    await client.get_access_token()
                except (AuthenticationFailed, InvalidMasterToken):
                    self._errors["base"] = "invalid_master_token"
                except Exception as err:
                    _LOGGER.exception("Unexpected error validating token: %s", err)
                    self._errors["base"] = "unknown"
                else:
                    self._master_token = master_token
                    self._username = username
                    self._auth_method = AUTH_METHOD_TOKEN

                    # Best-effort two-way sync to running Google Auth Hub Add-on
                    try:
                        addon_client = GoogleHomeAddonClient(self.hass, session=session)
                        await addon_client.async_push_token(username, master_token)
                    except Exception as sync_err:
                        _LOGGER.debug("Two-way token sync skipped: %s", sync_err)

                    if self._is_reauth_or_reconfigure():
                        return await self._async_finish_reauth(
                            master_token, username, AUTH_METHOD_TOKEN
                        )
                    return await self.async_step_mode()

        return self.async_show_form(
            step_id="token",
            data_schema=data_schema,
            errors=self._errors,
            description_placeholders={
                "setup_url": "https://accounts.google.com/EmbeddedSetup",
                "cookies_url": "https://accounts.google.com",
            },
        )

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Handle reconfiguration initiated from the integration menu."""
        entry = self._get_target_entry()
        if entry:
            self._username = str(entry.data.get(CONF_USERNAME, ""))
            self._addon_host = str(entry.data.get(CONF_ADDON_HOST, DEFAULT_ADDON_HOST))
            self._addon_port = int(entry.data.get(CONF_ADDON_PORT, DEFAULT_ADDON_PORT))
            self._addon_slug = entry.data.get(CONF_ADDON_SLUG)
        if user_input is None:
            await self._async_wake_addon_if_stopped()
        return await self.async_step_reauth_confirm(user_input)

    async def async_step_mode(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Select operation mode, home selection, and HA entity filtering."""
        if user_input is not None:
            mode = user_input.get(CONF_OPERATION_MODE, MODE_HYBRID)
            third_party_mode = user_input.get(
                CONF_THIRD_PARTY_ENTITY_MODE, DEFAULT_THIRD_PARTY_ENTITY_MODE
            )
            ignore_ha = user_input.get(
                CONF_IGNORE_HA_SYNCED_DEVICES, DEFAULT_IGNORE_HA_SYNCED_DEVICES
            )
            selected_homes = user_input.get(CONF_SELECTED_HOMES)
            mute_sdk_nightlight = user_input.get(
                CONF_MUTE_SDK_NIGHTLIGHT, DEFAULT_MUTE_SDK_NIGHTLIGHT
            )

            account_unique_id = (
                self._username.strip().lower()
                if self._username
                else (self._master_token[:32] if self._master_token else DOMAIN)
            )
            await self.async_set_unique_id(account_unique_id)
            self._abort_if_unique_id_configured()
            entry_data: dict[str, Any] = {
                CONF_AUTH_METHOD: self._auth_method,
                CONF_USERNAME: self._username,
                CONF_MASTER_TOKEN: self._master_token,
                CONF_OPERATION_MODE: mode,
                CONF_THIRD_PARTY_ENTITY_MODE: third_party_mode,
                CONF_MUTE_SDK_NIGHTLIGHT: mute_sdk_nightlight,
                CONF_IGNORE_HA_SYNCED_DEVICES: ignore_ha,
                CONF_SELECTED_HOMES: selected_homes,
                CONF_EXCLUDED_SERVICES: user_input.get(CONF_EXCLUDED_SERVICES, []),
                CONF_ADDON_HOST: self._addon_host,
                CONF_ADDON_PORT: self._addon_port,
            }
            if self._addon_slug:
                entry_data[CONF_ADDON_SLUG] = self._addon_slug
            return await self.async_finish_with_privacy(
                title=f"Google Home ({self._username})"
                if self._username
                else "Google Home",
                data=entry_data,
            )

        homes_options: list[SelectOptionDict] = []
        if self._master_token:
            try:
                client = GlocaltokensApiClient(
                    hass=self.hass,
                    session=async_get_clientsession(self.hass),
                    username=self._username,
                    master_token=self._master_token,
                )
                homes_dict = await client.async_get_available_homes()
                for hid, hname in homes_dict.items():
                    homes_options.append(SelectOptionDict(value=hid, label=hname))
            except Exception as err:
                _LOGGER.debug("Could not query homes during config flow: %s", err)

        service_options = await _async_service_options(
            self.hass, self._username, self._master_token, []
        )

        has_assistant_sdk = self.hass.services.has_service(
            "google_assistant_sdk", "send_text_command"
        )
        default_third_party_mode = (
            THIRD_PARTY_MODE_ASSISTANT_SDK
            if has_assistant_sdk
            else THIRD_PARTY_MODE_READONLY
        )
        initial_third_party_options = [
            THIRD_PARTY_MODE_READONLY,
            THIRD_PARTY_MODE_DIRECT_CLOUD,
        ]
        if has_assistant_sdk:
            initial_third_party_options.append(THIRD_PARTY_MODE_ASSISTANT_SDK)

        schema_dict: dict[Any, Any] = {
            vol.Optional(CONF_EXCLUDED_SERVICES, default=[]): SelectSelector(
                SelectSelectorConfig(
                    options=service_options, multiple=True, mode=SelectSelectorMode.LIST
                )
            ),
            vol.Required(CONF_OPERATION_MODE, default=MODE_HYBRID): SelectSelector(
                SelectSelectorConfig(
                    options=[MODE_HYBRID, MODE_LOCAL, MODE_CLOUD],
                    translation_key="operation_mode",
                    mode=SelectSelectorMode.DROPDOWN,
                )
            ),
            vol.Required(
                CONF_THIRD_PARTY_ENTITY_MODE, default=default_third_party_mode
            ): SelectSelector(
                SelectSelectorConfig(
                    options=initial_third_party_options,
                    translation_key="third_party_entity_mode",
                    mode=SelectSelectorMode.DROPDOWN,
                )
            ),
        }

        if homes_options:
            all_home_ids = [opt["value"] for opt in homes_options]
            schema_dict[vol.Optional(CONF_SELECTED_HOMES, default=all_home_ids)] = (
                SelectSelector(
                    SelectSelectorConfig(
                        options=homes_options,
                        multiple=True,
                        mode=SelectSelectorMode.LIST,
                    )
                )
            )

        schema_dict[
            vol.Required(
                CONF_IGNORE_HA_SYNCED_DEVICES,
                default=DEFAULT_IGNORE_HA_SYNCED_DEVICES,
            )
        ] = BooleanSelector()
        schema_dict[
            vol.Required(
                CONF_MUTE_SDK_NIGHTLIGHT,
                default=DEFAULT_MUTE_SDK_NIGHTLIGHT,
            )
        ] = BooleanSelector()

        return self.async_show_form(
            step_id="mode",
            data_schema=vol.Schema(schema_dict),
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        """Get options flow handler."""
        return GoogleHomeOptionsFlowHandler()
