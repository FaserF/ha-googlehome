"""Add-on specific config flow steps for Google Home (Google Auth Hub)."""

from __future__ import annotations

import asyncio
import logging
from typing import TYPE_CHECKING, Any

try:
    import probatio as vol
except ImportError:
    import voluptuous as vol  # type: ignore[no-redef]
from homeassistant.config_entries import ConfigFlowResult
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import (
    BooleanSelector,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
)

from .addon_client import GoogleHomeAddonClient
from .api import GlocaltokensApiClient
from .const import (
    AUTH_METHOD_ADDON,
    CONF_ADDON_ACTION,
    CONF_ADDON_HOST,
    CONF_ADDON_PORT,
    CONF_MASTER_TOKEN,
    CONF_PASSWORD,
    CONF_USERNAME,
    DEFAULT_ADDON_HOST,
    DEFAULT_ADDON_PORT,
)
from .exceptions import AuthenticationFailed, InvalidMasterToken

if TYPE_CHECKING:
    pass

_LOGGER: logging.Logger = logging.getLogger(__package__)


class AddonFlowMixin:
    """Mixin providing Google Auth Hub add-on steps to GoogleHomeFlowHandler."""

    if TYPE_CHECKING:
        hass: Any
        context: dict[str, Any]
        _username: str | None
        _master_token: str | None
        _addon_host: str
        _addon_port: int
        _addon_slug: str | None
        _auth_method: str
        _errors: dict[str, str]
        _discovered_device_name: str | None
        _discovery_source: str

        def async_show_form(self, **kwargs: Any) -> ConfigFlowResult: ...
        async def _async_probe_addon(
            self,
        ) -> tuple[str | None, dict[str, Any] | None]: ...
        async def async_step_mode(
            self, user_input: dict[str, Any] | None = None
        ) -> ConfigFlowResult: ...
        async def _async_finish_reauth(
            self,
            token: str,
            username: str | None = None,
            auth_method: str = AUTH_METHOD_ADDON,
        ) -> ConfigFlowResult: ...

    def _is_reauth_or_reconfigure(self) -> bool:
        """Return True if this flow updates an existing config entry."""
        ctx = getattr(self, "context", None) or {}
        return bool(ctx.get("entry_id"))

    def _resolved_ingress_slug(self) -> str:
        """Return the Supervisor add-on slug for Ingress URL generation."""
        if self._addon_slug:
            return self._addon_slug
        host = str(self._addon_host or "")
        if "edfe50eb" in host:
            return "edfe50eb_googlehome"
        if "local" in host:
            return "local_googlehome"
        return "605cee21_googlehome"

    async def _async_complete_addon_token(
        self, email: str, master_token: str
    ) -> ConfigFlowResult:
        """Validate acquired add-on Master Token and route to setup or reauth completion."""
        clean_token = "".join(master_token.split())
        session = async_get_clientsession(self.hass)
        client = GlocaltokensApiClient(
            hass=self.hass,
            session=session,
            username=email,
            master_token=clean_token,
        )
        try:
            await client.get_access_token()
        except (AuthenticationFailed, InvalidMasterToken):
            self._errors["base"] = "invalid_master_token"
            return await self.async_step_addon_login()
        except Exception as err:
            _LOGGER.exception("Error validating add-on token: %s", err)
            self._errors["base"] = "unknown"
            return await self.async_step_addon_login()

        self._username = email
        self._master_token = clean_token
        self._auth_method = AUTH_METHOD_ADDON

        if self._is_reauth_or_reconfigure():
            return await self._async_finish_reauth(
                clean_token, email, AUTH_METHOD_ADDON
            )
        return await self.async_step_addon_action()

    async def _async_connect_addon(self, host: str, port: int) -> ConfigFlowResult:
        """Connect to Google Auth Hub Add-on (auto-waking stopped add-on via Supervisor)."""
        self._addon_host = host
        self._addon_port = port
        self._auth_method = AUTH_METHOD_ADDON
        addon_client = GoogleHomeAddonClient(
            self.hass, default_host=host, default_port=port
        )

        found_host, data = await addon_client.async_fetch_session(
            preferred_host=host, port=port
        )
        if not found_host:
            sup_info = await addon_client.async_find_supervisor_addon()
            if sup_info:
                self._addon_slug = sup_info["slug"]
                if sup_info.get("state") != "started":
                    found_host, data = await addon_client.async_start_addon(
                        sup_info["slug"]
                    )

        if found_host and data:
            self._addon_host = found_host
            if data.get("addon_slug"):
                self._addon_slug = str(data["addon_slug"])
            master_token = data.get("master_token")
            email = data.get("email")
            if master_token and email:
                self._username = str(email)
                self._master_token = str(master_token)
                if self._is_reauth_or_reconfigure():
                    return await self._async_complete_addon_token(
                        self._username, self._master_token
                    )
                return await self.async_step_addon_existing()
            return await self.async_step_addon_login()

        self._errors = {"base": "cannot_connect_addon"}
        return self.async_show_form(
            step_id="addon",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_ADDON_HOST, default=host): str,
                    vol.Required(CONF_ADDON_PORT, default=port): int,
                }
            ),
            errors=self._errors,
        )

    async def async_step_addon_existing(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Prompt user whether to use existing Master Token or generate a new one."""
        if user_input is not None:
            action = user_input.get("existing_action", "use_existing")
            if action == "use_existing" and self._master_token and self._username:
                return await self._async_complete_addon_token(
                    self._username, self._master_token
                )
            self._master_token = None
            return await self.async_step_addon_login()

        data_schema = vol.Schema(
            {
                vol.Required("existing_action", default="use_existing"): SelectSelector(
                    SelectSelectorConfig(
                        options=["use_existing", "generate_new"],
                        translation_key="existing_action",
                        mode=SelectSelectorMode.DROPDOWN,
                    )
                ),
            }
        )

        return self.async_show_form(
            step_id="addon_existing",
            data_schema=data_schema,
            description_placeholders={
                "email": self._username or "Google Account",
            },
        )

    async def async_step_addon_login(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Unified Add-on login inside Home Assistant (credentials, token, or Ingress)."""
        self._errors = {}
        data_schema = vol.Schema(
            {
                vol.Optional(CONF_USERNAME, default=self._username or ""): str,
                vol.Optional(CONF_PASSWORD): TextSelector(
                    TextSelectorConfig(type=TextSelectorType.PASSWORD)
                ),
                vol.Optional(CONF_MASTER_TOKEN): TextSelector(
                    TextSelectorConfig(type=TextSelectorType.PASSWORD)
                ),
                vol.Optional("open_ingress", default=False): BooleanSelector(),
            }
        )

        if user_input is not None:
            if user_input.get("open_ingress"):
                return await self.async_step_addon_ingress()

            email = (user_input.get(CONF_USERNAME) or "").strip()
            password = (user_input.get(CONF_PASSWORD) or "").strip()
            token = (user_input.get(CONF_MASTER_TOKEN) or "").strip()

            if not email or "@" not in email or "." not in email:
                self._errors["base"] = "invalid_email"
            elif not password and not token:
                self._errors["base"] = "missing_credentials"
            else:
                addon_client = GoogleHomeAddonClient(
                    self.hass,
                    default_host=self._addon_host,
                    default_port=self._addon_port,
                )
                try:
                    status, data = await addon_client.async_start_auth(
                        self._addon_host,
                        self._addon_port,
                        email=email,
                        password=password or None,
                        token=token or None,
                    )
                    if (
                        status == 200
                        and data.get("success")
                        and data.get("master_token")
                    ):
                        return await self._async_complete_addon_token(
                            email, str(data["master_token"])
                        )
                    if status == 200 and data.get("requires_2fa"):
                        self._username = email
                        return await self.async_step_addon_2fa()
                    err_detail = str(data.get("detail", ""))
                    if (
                        "BadAuthentication" in err_detail
                        or "2FA_REQUIRED" in err_detail
                    ):
                        self._username = email
                        return await self.async_step_addon_2fa()
                    if "token format" in err_detail.lower():
                        self._errors["base"] = "invalid_token_format"
                    else:
                        self._errors["base"] = "invalid_auth"
                except Exception as err:
                    _LOGGER.exception("Error during add-on login: %s", err)
                    self._errors["base"] = "cannot_connect_addon"

        discovery_intro = ""
        if self._discovery_source == "zeroconf_with_addon":
            discovery_intro = f"🎉 **{self._discovered_device_name or 'Google Home'}** & active **Google Auth Hub Add-on** automatically discovered!\n\n"
        elif self._discovery_source == "hassio":
            discovery_intro = (
                "🚀 Active **Google Auth Hub Add-on** automatically discovered!\n\n"
            )

        return self.async_show_form(
            step_id="addon_login",
            data_schema=data_schema,
            errors=self._errors,
            description_placeholders={
                "discovery_intro": discovery_intro,
                "setup_url": "https://accounts.google.com/EmbeddedSetup",
            },
        )

    async def async_step_addon_2fa(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Non-blocking interactive 2FA monitoring step with Ingress Live Browser fallback."""
        self._errors = {}
        addon_client = GoogleHomeAddonClient(
            self.hass, default_host=self._addon_host, default_port=self._addon_port
        )

        if user_input is not None:
            if user_input.get("open_ingress"):
                return await self.async_step_addon_ingress()

            code = (user_input.get("two_factor_code") or "").strip()
            if code:
                try:
                    await addon_client.async_submit_2fa(
                        self._addon_host, self._addon_port, code
                    )
                except Exception as err:
                    _LOGGER.debug("Error submitting 2FA code: %s", err)

            for _ in range(8):
                await asyncio.sleep(1.0)
                data = await addon_client.async_get_auth_status(
                    self._addon_host, self._addon_port
                )
                if data.get("is_logged_in") and data.get("master_token"):
                    return await self._async_complete_addon_token(
                        str(data.get("email") or self._username or ""),
                        str(data["master_token"]),
                    )
                if data.get("error"):
                    self._errors["base"] = "invalid_auth"
                    break
        else:
            # Fast initial wait (max 8s) so HA UI stays responsive
            for _ in range(8):
                data = await addon_client.async_get_auth_status(
                    self._addon_host, self._addon_port
                )
                step = str(data.get("step", "starting"))
                if data.get("is_logged_in") and data.get("master_token"):
                    return await self._async_complete_addon_token(
                        str(data.get("email") or self._username or ""),
                        str(data["master_token"]),
                    )
                if (
                    data.get("error")
                    or step.startswith("2fa")
                    or step == "interactive_required"
                ):
                    break
                await asyncio.sleep(1.0)

        data = await addon_client.async_get_auth_status(
            self._addon_host, self._addon_port
        )
        if data.get("is_logged_in") and data.get("master_token"):
            return await self._async_complete_addon_token(
                str(data.get("email") or self._username or ""),
                str(data["master_token"]),
            )

        err = data.get("error")
        step = str(data.get("step", "starting"))
        two_factor = data.get("two_factor") or {}

        if err:
            self._errors["base"] = "invalid_auth"
            instruction = f"❌ **Authentication failed:** {err}"
        elif step == "2fa_prompt" and two_factor.get("number"):
            instruction = (
                f"📱 **Google sent a security prompt to your phone.**\n\n"
                f"Tap the number **{two_factor['number']}** on your smartphone, then click **Submit**."
            )
        elif step == "2fa_code":
            instruction = "🔐 **Enter the 6-digit verification code** from your SMS or Authenticator App below."
        elif step == "interactive_required" or data.get("interactive_needed"):
            reason = (
                data.get("interactive_reason")
                or "Interactive verification or CAPTCHA required."
            )
            instruction = f"🖥️ **{reason}**\n\nCheck **Open Add-on Ingress Web UI** below to finish in the Live Browser."
        elif step == "2fa_general":
            instruction = "📱 **Google is waiting for confirmation on your smartphone.**\n\nTap 'Yes' on your phone, then click **Submit**."
        else:
            instruction = f"⏳ Authenticating with Google... (`{step}` — click **Submit** to refresh status)"

        schema_fields: dict[Any, Any] = {}
        if step in ("2fa_code", "2fa_prompt", "2fa_general"):
            schema_fields[vol.Optional("two_factor_code")] = str
        schema_fields[vol.Optional("open_ingress", default=False)] = BooleanSelector()

        return self.async_show_form(
            step_id="addon_2fa",
            data_schema=vol.Schema(schema_fields),
            errors=self._errors,
            description_placeholders={"two_factor_instruction": instruction},
        )

    async def async_step_addon_ingress(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Guide user to Google Auth Hub Ingress Web UI (with Live Browser) and fetch token."""
        self._errors = {}
        ingress_url = f"/hassio/ingress/{self._resolved_ingress_slug()}"

        if user_input is not None:
            addon_client = GoogleHomeAddonClient(
                self.hass, default_host=self._addon_host, default_port=self._addon_port
            )
            found_host, data = await addon_client.async_fetch_session(
                preferred_host=self._addon_host, port=self._addon_port
            )
            if found_host and data and data.get("master_token"):
                self._addon_host = found_host
                email = str(data.get("email") or self._username or "")
                return await self._async_complete_addon_token(
                    email, str(data["master_token"])
                )
            self._errors["base"] = "addon_not_logged_in"

        return self.async_show_form(
            step_id="addon_ingress",
            data_schema=vol.Schema({}),
            errors=self._errors,
            description_placeholders={"ingress_url": ingress_url},
        )

    async def async_step_addon_action(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Offer user choice to stop/uninstall add-on or keep it running."""
        if user_input is not None:
            action = user_input.get(CONF_ADDON_ACTION, "stop")
            if action in ("stop", "uninstall"):
                addon_client = GoogleHomeAddonClient(self.hass)
                await addon_client.async_manage_addon(
                    action, preferred_slug=self._addon_slug
                )
            return await self.async_step_mode()

        data_schema = vol.Schema(
            {
                vol.Required(CONF_ADDON_ACTION, default="stop"): SelectSelector(
                    SelectSelectorConfig(
                        options=["stop", "uninstall", "keep_running"],
                        translation_key="addon_action",
                        mode=SelectSelectorMode.DROPDOWN,
                    )
                )
            }
        )

        return self.async_show_form(
            step_id="addon_action",
            data_schema=data_schema,
            description_placeholders={"email": self._username or ""},
        )

    async def async_step_addon(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Handle Add-on connection (auto-detected/auto-woken or manual host/port)."""
        self._errors = {}
        if user_input is not None:
            host = user_input.get(CONF_ADDON_HOST, DEFAULT_ADDON_HOST).strip()
            port = int(user_input.get(CONF_ADDON_PORT, DEFAULT_ADDON_PORT))
            return await self._async_connect_addon(host, port)

        return await self._async_connect_addon(self._addon_host, self._addon_port)
