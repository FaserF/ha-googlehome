"""Discovery flow mixin for Google Home config flow."""

from __future__ import annotations

import logging
from typing import Any

from homeassistant.config_entries import ConfigFlowResult
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.service_info.hassio import HassioServiceInfo

from .addon_client import GoogleHomeAddonClient
from .const import (
    AUTH_METHOD_ADDON,
    DEFAULT_ADDON_HOST,
    DEFAULT_ADDON_PORT,
    DOMAIN,
)

_LOGGER: logging.Logger = logging.getLogger(__package__)


class DiscoveryFlowMixin:
    """Handle Supervisor and Zeroconf discovery steps for Google Home."""

    hass: Any
    flow_id: str
    context: dict[str, Any]
    _addon_host: str
    _addon_port: int
    _addon_slug: str | None
    _auth_method: str
    _discovered_device_name: str | None
    _discovery_source: str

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
        if self._async_current_entries():  # type: ignore[attr-defined]
            return self.async_abort(reason="already_configured")  # type: ignore[attr-defined]

        _LOGGER.info(
            "Supervisor auto-discovered Google Auth Hub Add-on: %s", discovery_info
        )
        await self.async_set_unique_id(DOMAIN)  # type: ignore[attr-defined]
        self._abort_if_unique_id_configured()  # type: ignore[attr-defined]

        self._discovery_source = "hassio"
        self._auth_method = AUTH_METHOD_ADDON
        host = str(discovery_info.config.get("host", DEFAULT_ADDON_HOST))
        port = int(discovery_info.config.get("port", DEFAULT_ADDON_PORT))
        if slug := discovery_info.config.get("slug"):
            self._addon_slug = str(slug)
        return await self._async_connect_addon(host, port)  # type: ignore[attr-defined]

    async def async_step_zeroconf(self, discovery_info: Any) -> ConfigFlowResult:
        """Handle zeroconf discovery of Google Cast / Home devices."""
        if self._async_current_entries():  # type: ignore[attr-defined]
            return self.async_abort(reason="already_configured")  # type: ignore[attr-defined]

        await self.async_set_unique_id(DOMAIN)  # type: ignore[attr-defined]
        self._abort_if_unique_id_configured()  # type: ignore[attr-defined]

        for progress in self._async_in_progress(include_uninitialized=True):  # type: ignore[attr-defined]
            if progress.get("flow_id") != self.flow_id:
                return self.async_abort(reason="already_in_progress")  # type: ignore[attr-defined]

        device_name = "Google Home"
        properties = getattr(discovery_info, "properties", {})
        if isinstance(properties, dict) and "fn" in properties:
            fn_val = properties["fn"]
            if isinstance(fn_val, bytes):
                try:
                    device_name = fn_val.decode("utf-8")
                except UnicodeDecodeError as err:
                    _LOGGER.debug("Ignoring non-UTF-8 zeroconf fn property: %s", err)
            elif isinstance(fn_val, str):
                device_name = fn_val

        self._discovered_device_name = device_name
        self.context["title_placeholders"] = {"name": device_name}

        found_host, _ = await self._async_probe_addon()
        if found_host:
            self._discovery_source = "zeroconf_with_addon"
            return await self._async_connect_addon(found_host, DEFAULT_ADDON_PORT)  # type: ignore[attr-defined]

        self._discovery_source = "zeroconf_only"
        return await self.async_step_user()  # type: ignore[attr-defined]

    def _async_abort_discovery_flows(self) -> None:
        """Abort stale discovery flows so manual setup always proceeds cleanly."""
        current_flow_id = self.flow_id
        for progress in self._async_in_progress(include_uninitialized=True):  # type: ignore[attr-defined]
            flow_id = progress.get("flow_id")
            if flow_id and flow_id != current_flow_id:
                source = progress.get("context", {}).get("source", "")
                if source in ("zeroconf", "hassio", "discovery", "ssdp", "mqtt"):
                    self.hass.config_entries.flow.async_abort(flow_id)
