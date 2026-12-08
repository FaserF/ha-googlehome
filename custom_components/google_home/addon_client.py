"""Async HTTP & Supervisor helper for communicating with the Google Auth Hub Add-on."""

from __future__ import annotations

import asyncio
import logging
import os
from typing import TYPE_CHECKING, Any

import aiohttp
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import (
    ADDON_CONTAINER_HOSTS,
    CONF_ADDON_HOST,
    CONF_ADDON_PORT,
    CONF_ADDON_SLUG,
    CONF_MASTER_TOKEN,
    CONF_USERNAME,
    DEFAULT_ADDON_HOST,
    DEFAULT_ADDON_PORT,
)

if TYPE_CHECKING:
    from homeassistant.config_entries import ConfigEntry
    from homeassistant.core import HomeAssistant

_LOGGER: logging.Logger = logging.getLogger(__package__)


class GoogleHomeAddonClient:
    """Async client for Google Auth Hub Add-on HTTP API and Supervisor lifecycle."""

    def __init__(
        self,
        hass: HomeAssistant,
        default_host: str = DEFAULT_ADDON_HOST,
        default_port: int = DEFAULT_ADDON_PORT,
        session: aiohttp.ClientSession | None = None,
    ) -> None:
        """Initialize the add-on client."""
        self.hass = hass
        self.default_host = default_host
        self.default_port = default_port
        self._session = session

    def _get_session(self) -> aiohttp.ClientSession:
        """Lazily resolve the shared Home Assistant aiohttp ClientSession."""
        if self._session is None:
            self._session = async_get_clientsession(self.hass)
        return self._session

    def _supervisor_headers(self) -> dict[str, str]:
        """Return Authorization headers when SUPERVISOR_TOKEN is available."""
        token = os.getenv("SUPERVISOR_TOKEN", "")
        return {"Authorization": f"Bearer {token}"} if token else {}

    def get_candidate_hosts(
        self,
        preferred_host: str | None = None,
        extra_hosts: list[str] | None = None,
    ) -> list[str]:
        """Return ordered, deduplicated container host candidates."""
        hosts: list[str] = []
        for candidate in [preferred_host, *(extra_hosts or []), *ADDON_CONTAINER_HOSTS]:
            if candidate and candidate not in hosts:
                hosts.append(candidate)
        return hosts

    async def async_find_supervisor_addon(self) -> dict[str, Any] | None:
        """Query Home Assistant Supervisor for installed googlehome add-on metadata."""
        headers = self._supervisor_headers()
        if not headers:
            return None
        try:
            async with self._get_session().get(
                "http://supervisor/addons",
                headers=headers,
                timeout=aiohttp.ClientTimeout(total=3),
            ) as resp:
                if resp.status != 200:
                    return None
                payload = await resp.json()
                addons = (payload.get("data") or {}).get("addons") or []
                for addon in addons:
                    slug = str(addon.get("slug") or "")
                    if slug == "googlehome" or slug.endswith("_googlehome"):
                        return {
                            "slug": slug,
                            "hostname": addon.get("hostname") or slug.replace("_", "-"),
                            "state": addon.get("state", "unknown"),
                            "version": addon.get("version"),
                            "name": addon.get("name", "Google Auth Hub"),
                        }
        except Exception as err:
            _LOGGER.debug("Supervisor add-on lookup failed: %s", err)
        return None

    async def async_start_addon(
        self, slug: str, wait_timeout: float = 15.0
    ) -> tuple[str | None, dict[str, Any] | None]:
        """Start an installed-but-stopped googlehome add-on via Supervisor and wait until healthy."""
        headers = self._supervisor_headers()
        if not headers or not slug:
            return None, None
        try:
            async with self._get_session().post(
                f"http://supervisor/addons/{slug}/start",
                headers=headers,
                timeout=aiohttp.ClientTimeout(total=10),
            ) as resp:
                if resp.status not in (200, 201):
                    _LOGGER.debug(
                        "Supervisor start for %s returned HTTP %s", slug, resp.status
                    )
                    return None, None
        except Exception as err:
            _LOGGER.debug("Supervisor start call for %s failed: %s", slug, err)
            return None, None

        expected_host = slug.replace("_", "-")
        deadline = asyncio.get_running_loop().time() + wait_timeout
        while asyncio.get_running_loop().time() < deadline:
            found_host, session_data = await self.async_fetch_session(
                preferred_host=expected_host,
                port=self.default_port,
            )
            if found_host and session_data is not None:
                return found_host, session_data
            await asyncio.sleep(1.0)
        return None, None

    async def async_manage_addon(
        self, action: str, preferred_slug: str | None = None
    ) -> bool:
        """Execute 'stop' or 'uninstall' on the installed googlehome add-on via Supervisor."""
        if action not in ("stop", "uninstall"):
            return False
        headers = self._supervisor_headers()
        if not headers:
            return False

        slugs: list[str] = []
        if preferred_slug:
            slugs.append(preferred_slug)
        sup_info = await self.async_find_supervisor_addon()
        if sup_info and sup_info.get("slug") and sup_info["slug"] not in slugs:
            slugs.append(str(sup_info["slug"]))
        for fallback in (
            "605cee21_googlehome",
            "edfe50eb_googlehome",
            "local_googlehome",
            "googlehome",
        ):
            if fallback not in slugs:
                slugs.append(fallback)

        for slug in slugs:
            try:
                async with self._get_session().post(
                    f"http://supervisor/addons/{slug}/{action}",
                    headers=headers,
                    timeout=aiohttp.ClientTimeout(total=10),
                ) as resp:
                    if resp.status in (200, 201):
                        _LOGGER.info(
                            "Successfully triggered %s on add-on %s", action, slug
                        )
                        return True
            except Exception as err:
                _LOGGER.debug("Addon supervisor %s failed on %s: %s", action, slug, err)
        return False

    async def async_fetch_session(
        self,
        preferred_host: str | None = None,
        port: int | None = None,
        extra_hosts: list[str] | None = None,
    ) -> tuple[str | None, dict[str, Any] | None]:
        """Probe candidate hosts concurrently and return (host, session_dict)."""
        target_port = port or self.default_port
        hosts = self.get_candidate_hosts(
            preferred_host or self.default_host, extra_hosts
        )
        headers = self._supervisor_headers()

        async def _probe(host: str) -> tuple[str, dict[str, Any]] | None:
            url = f"http://{host}:{target_port}/api/v1/session"
            try:
                async with self._get_session().get(
                    url,
                    headers=headers,
                    timeout=aiohttp.ClientTimeout(total=1.2),
                ) as resp:
                    if resp.status == 200:
                        data = await resp.json()
                        if isinstance(data, dict):
                            return host, data
            except Exception as err:
                _LOGGER.debug("Add-on probe failed for %s: %s", url, err)
            return None

        results = await asyncio.gather(
            *[_probe(h) for h in hosts], return_exceptions=True
        )
        for res in results:
            if isinstance(res, tuple):
                return res
        return None, None

    async def async_start_auth(
        self,
        host: str,
        port: int,
        email: str,
        password: str | None = None,
        token: str | None = None,
    ) -> tuple[int, dict[str, Any]]:
        """Initiate authentication on the add-on."""
        payload: dict[str, Any] = {"email": email}
        if password:
            payload["password"] = password
        if token:
            payload["token"] = token
        async with self._get_session().post(
            f"http://{host}:{port}/api/v1/auth/start",
            json=payload,
            headers=self._supervisor_headers(),
            timeout=aiohttp.ClientTimeout(total=20),
        ) as resp:
            data = await resp.json()
            return resp.status, data if isinstance(data, dict) else {}

    async def async_get_auth_status(self, host: str, port: int) -> dict[str, Any]:
        """Poll ongoing auth status on the add-on."""
        try:
            async with self._get_session().get(
                f"http://{host}:{port}/api/v1/auth/status",
                headers=self._supervisor_headers(),
                timeout=aiohttp.ClientTimeout(total=5),
            ) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    return data if isinstance(data, dict) else {}
        except Exception as err:
            _LOGGER.debug("Add-on auth status poll failed: %s", err)
        return {}

    async def async_submit_2fa(self, host: str, port: int, code: str) -> dict[str, Any]:
        """Submit a 2FA code to the add-on."""
        async with self._get_session().post(
            f"http://{host}:{port}/api/v1/auth/2fa",
            json={"code": code},
            headers=self._supervisor_headers(),
            timeout=aiohttp.ClientTimeout(total=10),
        ) as resp:
            data = await resp.json()
            return data if isinstance(data, dict) else {}

    async def async_cancel_auth(self, host: str, port: int) -> bool:
        """Cancel an ongoing auth attempt on the add-on."""
        try:
            async with self._get_session().post(
                f"http://{host}:{port}/api/v1/auth/cancel",
                headers=self._supervisor_headers(),
                timeout=aiohttp.ClientTimeout(total=5),
            ) as resp:
                return resp.status == 200
        except Exception as err:
            _LOGGER.debug("Add-on auth cancel failed: %s", err)
            return False

    async def async_push_token(
        self,
        email: str,
        master_token: str,
        preferred_host: str | None = None,
        port: int | None = None,
    ) -> bool:
        """Best-effort two-way sync of a verified token into a running add-on."""
        try:
            found_host, _ = await self.async_fetch_session(
                preferred_host=preferred_host, port=port
            )
            if not found_host:
                return False
            status, data = await self.async_start_auth(
                found_host,
                port or self.default_port,
                email=email,
                token=master_token,
            )
            return status == 200 and bool(data.get("success"))
        except Exception as err:
            _LOGGER.debug("Best-effort token push to add-on skipped: %s", err)
            return False


async def async_try_recover_token_from_addon(
    hass: HomeAssistant, entry: ConfigEntry | None
) -> str | None:
    """Silently check a running add-on for a refreshed Master Token before failing auth.

    Intentionally never starts a stopped add-on during background coordinator polls.
    """
    if entry is None:
        return None
    if (
        not os.getenv("SUPERVISOR_TOKEN")
        and entry.data.get("auth_method") != "addon"
        and not entry.data.get(CONF_ADDON_HOST)
    ):
        return None
    try:
        from .api import GlocaltokensApiClient

        client = GoogleHomeAddonClient(hass)
        pref_host = entry.data.get(CONF_ADDON_HOST, DEFAULT_ADDON_HOST)
        pref_port = int(entry.data.get(CONF_ADDON_PORT, DEFAULT_ADDON_PORT))
        found_host, session_data = await client.async_fetch_session(
            preferred_host=pref_host, port=pref_port
        )
        if not found_host or not session_data:
            return None

        new_token = str(session_data.get("master_token") or "").strip()
        addon_email = str(session_data.get("email") or "").strip()
        if not new_token:
            return None

        current_token = str(
            entry.options.get(CONF_MASTER_TOKEN, entry.data.get(CONF_MASTER_TOKEN))
            or ""
        ).strip()
        if new_token == current_token:
            return None

        entry_email = str(entry.data.get(CONF_USERNAME) or "").strip()
        if entry_email and addon_email and addon_email.lower() != entry_email.lower():
            return None

        api_client = GlocaltokensApiClient(
            hass=hass,
            session=async_get_clientsession(hass),
            username=entry_email or addon_email,
            master_token=new_token,
        )
        await api_client.get_access_token()

        updated_data = {
            **entry.data,
            CONF_MASTER_TOKEN: new_token,
            CONF_ADDON_HOST: found_host,
            CONF_ADDON_PORT: pref_port,
        }
        if session_data.get("addon_slug"):
            updated_data[CONF_ADDON_SLUG] = session_data["addon_slug"]
        if addon_email and not entry_email:
            updated_data[CONF_USERNAME] = addon_email

        updated_options = {**entry.options}
        if CONF_MASTER_TOKEN in updated_options:
            updated_options[CONF_MASTER_TOKEN] = new_token

        hass.config_entries.async_update_entry(
            entry, data=updated_data, options=updated_options
        )
        _LOGGER.info(
            "Silently recovered updated Master Token from Google Auth Hub Add-on (%s)",
            found_host,
        )
        return new_token
    except Exception as err:
        _LOGGER.debug("Silent add-on token recovery did not apply: %s", err)
        return None
