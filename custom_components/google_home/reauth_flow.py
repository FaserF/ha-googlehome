"""Re-authentication & reconfigure flow mixin for Google Home (Trade-Republic parity)."""

from __future__ import annotations

import logging
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any

try:
    import probatio as vol
except ImportError:
    import voluptuous as vol  # type: ignore[no-redef]
from homeassistant.config_entries import SOURCE_RECONFIGURE, ConfigFlowResult
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import (
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
)

from .addon_client import GoogleHomeAddonClient
from .api import GlocaltokensApiClient
from .const import (
    AUTH_METHOD_ADDON,
    CONF_ADDON_HOST,
    CONF_ADDON_PORT,
    CONF_ADDON_SLUG,
    CONF_AUTH_METHOD,
    CONF_MASTER_TOKEN,
    CONF_USERNAME,
    DEFAULT_ADDON_HOST,
    DEFAULT_ADDON_PORT,
)
from .exceptions import AuthenticationFailed, InvalidMasterToken

if TYPE_CHECKING:
    from homeassistant.config_entries import ConfigEntry

_LOGGER: logging.Logger = logging.getLogger(__package__)


class ReauthFlowMixin:
    """Mixin providing 4-option reauth and reconfigure flows with Supervisor auto-wake."""

    if TYPE_CHECKING:
        hass: Any
        source: str
        context: dict[str, Any]
        _username: str | None
        _master_token: str | None
        _addon_host: str
        _addon_port: int
        _addon_slug: str | None
        _auth_method: str
        _errors: dict[str, str]

        def _get_reauth_entry(self) -> ConfigEntry: ...
        def async_show_form(self, **kwargs: Any) -> ConfigFlowResult: ...
        def async_update_reload_and_abort(
            self, entry: ConfigEntry, **kwargs: Any
        ) -> ConfigFlowResult: ...
        async def _async_probe_addon(
            self,
        ) -> tuple[str | None, dict[str, Any] | None]: ...
        async def async_step_token(
            self, user_input: dict[str, Any] | None = None
        ) -> ConfigFlowResult: ...
        async def async_step_addon_login(
            self, user_input: dict[str, Any] | None = None
        ) -> ConfigFlowResult: ...
        async def async_step_addon_ingress(
            self, user_input: dict[str, Any] | None = None
        ) -> ConfigFlowResult: ...

    def _get_target_entry(self) -> ConfigEntry | None:
        """Resolve existing ConfigEntry for either reauth or reconfigure."""
        ctx = getattr(self, "context", None) or {}
        entry_id = ctx.get("entry_id")
        if entry_id and self.hass:
            entry = self.hass.config_entries.async_get_entry(entry_id)
            if entry is not None:
                return entry
        try:
            return self._get_reauth_entry()
        except Exception as err:
            _LOGGER.debug("No reauth entry resolved directly: %s", err)
            return None

    async def _async_finish_reauth(
        self,
        token: str,
        username: str | None = None,
        auth_method: str = AUTH_METHOD_ADDON,
    ) -> ConfigFlowResult:
        """Validate new Master Token, persist entry data/options, reload and abort."""
        clean_token = "".join(token.split())
        entry = self._get_target_entry()
        effective_user = (
            username
            or self._username
            or (entry.data.get(CONF_USERNAME) if entry else None)
            or ""
        )

        session = async_get_clientsession(self.hass)
        client = GlocaltokensApiClient(
            hass=self.hass,
            session=session,
            username=effective_user,
            master_token=clean_token,
        )
        try:
            await client.get_access_token()
        except (AuthenticationFailed, InvalidMasterToken):
            self._errors["base"] = "invalid_master_token"
            return await self.async_step_reauth_confirm()
        except Exception as err:
            _LOGGER.exception("Unexpected error validating token in reauth: %s", err)
            self._errors["base"] = "unknown"
            return await self.async_step_reauth_confirm()

        if entry is None:
            self._errors["base"] = "unknown"
            return await self.async_step_reauth_confirm()

        new_data = {
            **entry.data,
            CONF_MASTER_TOKEN: clean_token,
            CONF_AUTH_METHOD: auth_method,
            CONF_ADDON_HOST: self._addon_host,
            CONF_ADDON_PORT: self._addon_port,
        }
        if effective_user:
            new_data[CONF_USERNAME] = effective_user
        if self._addon_slug:
            new_data[CONF_ADDON_SLUG] = self._addon_slug

        new_options = {**entry.options}
        if CONF_MASTER_TOKEN in new_options:
            new_options[CONF_MASTER_TOKEN] = clean_token

        reason = (
            "reconfigure_successful"
            if getattr(self, "source", "") == SOURCE_RECONFIGURE
            else "reauth_successful"
        )
        return self.async_update_reload_and_abort(
            entry,
            data=new_data,
            options=new_options,
            reason=reason,
        )

    async def _async_wake_addon_if_stopped(
        self,
    ) -> tuple[str | None, dict[str, Any] | None]:
        """Probe running add-on and auto-wake it via Supervisor if installed-but-stopped."""
        addon_client = GoogleHomeAddonClient(
            self.hass, default_host=self._addon_host, default_port=self._addon_port
        )
        found_host, data = await addon_client.async_fetch_session(
            preferred_host=self._addon_host, port=self._addon_port
        )
        if found_host:
            self._addon_host = found_host
            if data and data.get("addon_slug"):
                self._addon_slug = str(data["addon_slug"])
            return found_host, data

        sup_info = await addon_client.async_find_supervisor_addon()
        if sup_info:
            self._addon_slug = sup_info["slug"]
            if sup_info.get("state") != "started":
                woke_host, woke_data = await addon_client.async_start_addon(
                    sup_info["slug"]
                )
                if woke_host:
                    self._addon_host = woke_host
                    return woke_host, woke_data
        return None, None

    async def async_step_reauth(
        self, entry_data: Mapping[str, Any]
    ) -> ConfigFlowResult:
        """Handle re-authentication initiation with hybrid add-on auto-wake."""
        self._username = str(entry_data.get(CONF_USERNAME, ""))
        self._addon_host = str(entry_data.get(CONF_ADDON_HOST, DEFAULT_ADDON_HOST))
        self._addon_port = int(entry_data.get(CONF_ADDON_PORT, DEFAULT_ADDON_PORT))
        self._addon_slug = entry_data.get(CONF_ADDON_SLUG)
        self._errors = {}

        await self._async_wake_addon_if_stopped()
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Present Trade-Republic-style 4-option re-authentication & reconfigure menu."""
        entry = self._get_target_entry()
        if entry and not self._username:
            self._username = str(entry.data.get(CONF_USERNAME, ""))
        if entry:
            self._addon_host = str(entry.data.get(CONF_ADDON_HOST, self._addon_host))
            self._addon_port = int(entry.data.get(CONF_ADDON_PORT, self._addon_port))
            if not self._addon_slug:
                self._addon_slug = entry.data.get(CONF_ADDON_SLUG)

        if user_input is not None:
            self._errors = {}
            action = user_input.get("reauth_action", "manual")
            if action == "sync":
                found_host, session_data = await self._async_probe_addon()
                if found_host and session_data and session_data.get("master_token"):
                    self._addon_host = found_host
                    return await self._async_finish_reauth(
                        str(session_data["master_token"]),
                        str(session_data.get("email") or self._username or ""),
                        AUTH_METHOD_ADDON,
                    )
                self._errors["base"] = "addon_no_session"
            elif action == "in_ha":
                found_host, _ = await self._async_wake_addon_if_stopped()
                if found_host:
                    return await self.async_step_addon_login()
                self._errors["base"] = "cannot_connect_addon"
            elif action == "ingress":
                return await self.async_step_addon_ingress()
            elif action == "manual":
                return await self.async_step_token()

        found_host, addon_session = await self._async_probe_addon()
        has_active = bool(
            found_host and addon_session and addon_session.get("master_token")
        )
        if found_host:
            self._addon_host = found_host
            if addon_session and addon_session.get("addon_slug"):
                self._addon_slug = str(addon_session["addon_slug"])
            if has_active:
                step_id = "reauth_confirm"
                default_action = "sync"
            else:
                step_id = "reauth_confirm_no_session"
                default_action = "in_ha"
        else:
            step_id = "reauth_confirm_offline"
            default_action = "manual"

        data_schema = vol.Schema(
            {
                vol.Required("reauth_action", default=default_action): SelectSelector(
                    SelectSelectorConfig(
                        options=["sync", "in_ha", "ingress", "manual"],
                        translation_key="reauth_action",
                        mode=SelectSelectorMode.LIST,
                    )
                )
            }
        )
        return self.async_show_form(
            step_id=step_id,
            data_schema=data_schema,
            errors=self._errors,
            description_placeholders={
                "username": self._username or "Google Account",
                "addon_host": self._addon_host,
                "addon_port": str(self._addon_port),
            },
        )

    async def async_step_reauth_confirm_no_session(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Handle reauth confirmation when add-on is running without an active token."""
        return await self.async_step_reauth_confirm(user_input)

    async def async_step_reauth_confirm_offline(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Handle reauth confirmation when add-on is unreachable."""
        return await self.async_step_reauth_confirm(user_input)

    async def async_step_reauth_addon(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Backwards-compatible alias forwarding to unified reauth confirm."""
        return await self.async_step_reauth_confirm(user_input)
