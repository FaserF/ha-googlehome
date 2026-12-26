"""REST API views for the embedded Google Auth Hub panel in ha-googlehome."""

from __future__ import annotations

import logging
from typing import Any

_LOGGER = logging.getLogger(__name__)

from aiohttp import web
from homeassistant.components.http import HomeAssistantView
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .auth_hub import (
    async_deploy_findmy_secrets,
    async_detect_legacy_googlehome_addon,
    async_migrate_legacy_addon_session,
    async_sync_googlefindmy_entries,
    exchange_adm_token_sync,
    exchange_oauth_token_sync,
    validate_findmy_bundle,
    verify_master_token_sync,
)
from .config_flow_helpers import discover_companion_entries
from .const import (
    CONF_BROWSERLESS_URL,
    CONF_FINDMY_ADM_TOKEN,
    CONF_FINDMY_OWNER_KEY,
    CONF_FINDMY_SHARED_KEY,
    CONF_MASTER_TOKEN,
    CONF_USERNAME,
    DOMAIN,
)
from .google_auth_base import (
    async_reload_domain_entries,
    async_share_google_oauth_credentials,
)


def _first_entry(hass: HomeAssistant) -> Any:
    entries = hass.config_entries.async_entries(DOMAIN)
    return entries[0] if entries else None


class GoogleAuthHubStatusView(HomeAssistantView):
    """Return Google Auth Hub status, FindMy readiness, and legacy add-on info."""

    url = "/api/google_home/hub/status"
    name = "api:google_home:hub:status"
    requires_auth = True

    async def get(self, request: web.Request) -> web.Response:
        """Handle GET /api/google_home/hub/status."""
        hass: HomeAssistant = request.app["hass"]
        entry = _first_entry(hass)
        if not entry:
            return self.json({"configured": False})
        merged = {**entry.data, **entry.options}
        email = str(merged.get(CONF_USERNAME, ""))
        master_token = str(merged.get(CONF_MASTER_TOKEN, ""))
        adm_token = str(merged.get(CONF_FINDMY_ADM_TOKEN, ""))
        shared_key = str(merged.get(CONF_FINDMY_SHARED_KEY, ""))
        owner_key = str(merged.get(CONF_FINDMY_OWNER_KEY, ""))

        findmy = validate_findmy_bundle(
            email, master_token, shared_key, adm_token, owner_key
        )
        addon = await async_detect_legacy_googlehome_addon(
            async_get_clientsession(hass)
        )
        findmy_entries = list(hass.config_entries.async_entries("googlefindmy"))
        companions = discover_companion_entries(
            hass, {"mcphub": ("api_url", "api_key")}
        )
        return self.json(
            {
                "configured": True,
                "email": email,
                "has_master_token": bool(master_token),
                "browserless_url": str(merged.get(CONF_BROWSERLESS_URL, "")),
                "mcphub_url": str(companions.get("mcphub", {}).get("api_url") or ""),
                "findmy": {
                    "ready": findmy["ready"],
                    "checks": findmy["checks"],
                    "missing": findmy["missing"],
                    "integration_entries": len(findmy_entries),
                },
                "legacy_addon": addon,
            }
        )


class GoogleAuthHubVerifyView(HomeAssistantView):
    """Verify and store a Google Master Token."""

    url = "/api/google_home/hub/verify"
    name = "api:google_home:hub:verify"
    requires_auth = True

    async def post(self, request: web.Request) -> web.Response:
        """Handle POST /api/google_home/hub/verify."""
        hass: HomeAssistant = request.app["hass"]
        entry = _first_entry(hass)
        if not entry:
            return self.json({"error": "Not configured"}, status_code=404)
        body = await request.json()
        merged = {**entry.data, **entry.options}
        email = str(body.get("email") or merged.get(CONF_USERNAME, "")).strip()
        oauth_token = str(body.get("oauth_token") or "").strip()
        token = str(
            body.get("master_token") or merged.get(CONF_MASTER_TOKEN, "")
        ).strip()
        if oauth_token and email:
            exchanged, ex_msg = await hass.async_add_executor_job(
                exchange_oauth_token_sync, email, oauth_token
            )
            if not exchanged:
                return self.json({"valid": False, "message": ex_msg}, status_code=400)
            token = exchanged
        if not email or not token:
            return self.json(
                {
                    "valid": False,
                    "message": "Email and master_token or oauth_token required.",
                },
                status_code=400,
            )

        valid, msg = await hass.async_add_executor_job(
            verify_master_token_sync, email, token
        )
        if valid:
            new_opts = {**entry.options, CONF_USERNAME: email, CONF_MASTER_TOKEN: token}
            adm_token, _ = await hass.async_add_executor_job(
                exchange_adm_token_sync, email, token
            )
            if adm_token:
                new_opts[CONF_FINDMY_ADM_TOKEN] = adm_token
            hass.config_entries.async_update_entry(entry, options=new_opts)
            await async_sync_googlefindmy_entries(hass, email, token)
            await async_reload_domain_entries(hass, "googlefindmy")
        return self.json({"valid": valid, "message": msg, "has_master_token": valid})


class GoogleAuthHubFindMyView(HomeAssistantView):
    """Validate and deploy GoogleFindMy-HA secrets.json."""

    url = "/api/google_home/hub/findmy"
    name = "api:google_home:hub:findmy"
    requires_auth = True

    async def post(self, request: web.Request) -> web.Response:
        """Handle POST /api/google_home/hub/findmy."""
        hass: HomeAssistant = request.app["hass"]
        entry = _first_entry(hass)
        if not entry:
            return self.json({"error": "Not configured"}, status_code=404)
        body = await request.json()
        merged = {**entry.data, **entry.options}
        email = str(merged.get(CONF_USERNAME, ""))
        master_token = str(merged.get(CONF_MASTER_TOKEN, ""))
        shared_key = str(
            body.get("shared_key") or merged.get(CONF_FINDMY_SHARED_KEY, "")
        )
        owner_key = str(body.get("owner_key") or merged.get(CONF_FINDMY_OWNER_KEY, ""))
        adm_token = str(merged.get(CONF_FINDMY_ADM_TOKEN, ""))

        if not adm_token and email and master_token:
            minted, _ = await hass.async_add_executor_job(
                exchange_adm_token_sync, email, master_token
            )
            if minted:
                adm_token = minted

        validation = validate_findmy_bundle(
            email, master_token, shared_key, adm_token, owner_key
        )
        new_opts = {
            **entry.options,
            CONF_FINDMY_SHARED_KEY: shared_key,
            CONF_FINDMY_OWNER_KEY: owner_key,
            CONF_FINDMY_ADM_TOKEN: adm_token,
        }
        hass.config_entries.async_update_entry(entry, options=new_opts)

        if not validation["ready"]:
            return self.json(
                {"deployed": False, "validation": validation}, status_code=400
            )
        path = await async_deploy_findmy_secrets(hass, validation["bundle"])
        reload_res = await async_reload_domain_entries(hass, "googlefindmy")
        return self.json(
            {
                "deployed": True,
                "path": path,
                "validation": validation,
                "reload": reload_res,
            }
        )


class GoogleAuthHubMigrateView(HomeAssistantView):
    """Import session.json from legacy googlehome add-on and stop it."""

    url = "/api/google_home/hub/migrate"
    name = "api:google_home:hub:migrate"
    requires_auth = True

    async def post(self, request: web.Request) -> web.Response:
        """Handle POST /api/google_home/hub/migrate."""
        hass: HomeAssistant = request.app["hass"]
        entry = _first_entry(hass)
        if not entry:
            return self.json({"error": "Not configured"}, status_code=404)
        res = await async_migrate_legacy_addon_session(hass, entry, stop_addon=True)
        return self.json(res)


class GoogleAuthHubOneClickSetupView(HomeAssistantView):
    """Unified 1-click Google Auth + FindMy deploy + reload + OAuth2 credential sharing."""

    url = "/api/google_home/hub/one-click-setup"
    name = "api:google_home:hub:one-click-setup"
    requires_auth = True

    async def post(self, request: web.Request) -> web.Response:
        """Handle POST /api/google_home/hub/one-click-setup."""
        hass: HomeAssistant = request.app["hass"]
        entry = _first_entry(hass)
        if not entry:
            return self.json({"error": "Not configured"}, status_code=404)
        body = await request.json()
        merged = {**entry.data, **entry.options}
        email = str(body.get("email") or merged.get(CONF_USERNAME, "")).strip()
        oauth_token = str(body.get("oauth_token") or "").strip()
        master_token = str(
            body.get("master_token") or merged.get(CONF_MASTER_TOKEN, "")
        ).strip()
        shared_key = str(
            body.get("shared_key") or merged.get(CONF_FINDMY_SHARED_KEY, "")
        ).strip()
        owner_key = str(
            body.get("owner_key") or merged.get(CONF_FINDMY_OWNER_KEY, "")
        ).strip()
        adm_token = str(merged.get(CONF_FINDMY_ADM_TOKEN, "")).strip()

        if oauth_token and email:
            exchanged, ex_msg = await hass.async_add_executor_job(
                exchange_oauth_token_sync, email, oauth_token
            )
            if not exchanged:
                return self.json({"success": False, "message": ex_msg}, status_code=400)
            master_token = exchanged

        if email and master_token and (body.get("master_token") or oauth_token):
            valid, msg = await hass.async_add_executor_job(
                verify_master_token_sync, email, master_token
            )
            if not valid:
                return self.json({"success": False, "message": msg}, status_code=400)

        if not adm_token and email and master_token:
            minted, _ = await hass.async_add_executor_job(
                exchange_adm_token_sync, email, master_token
            )
            if minted:
                adm_token = minted

        new_opts = {
            **entry.options,
            CONF_USERNAME: email,
            CONF_MASTER_TOKEN: master_token,
            CONF_FINDMY_ADM_TOKEN: adm_token,
            CONF_FINDMY_SHARED_KEY: shared_key,
            CONF_FINDMY_OWNER_KEY: owner_key,
        }
        hass.config_entries.async_update_entry(entry, options=new_opts)
        synced_entries = await async_sync_googlefindmy_entries(
            hass, email, master_token
        )
        if synced_entries:
            await async_reload_domain_entries(hass, "googlefindmy")

        oauth_shared: dict[str, bool] = {}
        client_id = str(body.get("client_id") or "").strip()
        client_secret = str(body.get("client_secret") or "").strip()
        if client_id and client_secret:
            oauth_shared = await async_share_google_oauth_credentials(
                hass, client_id, client_secret
            )

        validation = validate_findmy_bundle(
            email, master_token, shared_key, adm_token, owner_key
        )
        if not validation["ready"]:
            return self.json(
                {
                    "success": False,
                    "deployed": False,
                    "interactive_required": "shared_key"
                    in validation.get("missing", []),
                    "embedded_setup_url": "https://accounts.google.com/EmbeddedSetup",
                    "validation": validation,
                    "oauth_shared": oauth_shared,
                },
                status_code=200,
            )

        path = await async_deploy_findmy_secrets(hass, validation["bundle"])
        reload_res = await async_reload_domain_entries(hass, "googlefindmy")
        return self.json(
            {
                "success": True,
                "deployed": True,
                "path": path,
                "reload": reload_res,
                "validation": validation,
                "oauth_shared": oauth_shared,
            }
        )


def async_register_hub_api_views(hass: HomeAssistant) -> None:
    """Register Google Auth Hub REST API views."""
    hass.http.register_view(GoogleAuthHubStatusView())
    hass.http.register_view(GoogleAuthHubVerifyView())
    hass.http.register_view(GoogleAuthHubFindMyView())
    hass.http.register_view(GoogleAuthHubMigrateView())
    hass.http.register_view(GoogleAuthHubOneClickSetupView())


async def async_setup_auth_hub(hass: HomeAssistant, entry: Any) -> None:
    """Register Auth Hub static assets, panel, and services."""
    from pathlib import Path

    from .const import (
        AUTH_HUB_PANEL_ICON,
        AUTH_HUB_PANEL_TITLE,
        AUTH_HUB_PANEL_URL_PATH,
        AUTH_HUB_STATIC_PATH,
        CONF_SHOW_PANEL,
    )

    if not hass.data.get(f"{DOMAIN}_hub_registered") and hasattr(hass, "http"):
        try:
            from homeassistant.components.http import StaticPathConfig

            static_dir = Path(__file__).parent / "static" / "panel"
            await hass.http.async_register_static_paths(
                [
                    StaticPathConfig(
                        AUTH_HUB_STATIC_PATH, str(static_dir), cache_headers=True
                    )
                ]
            )
            async_register_hub_api_views(hass)
            hass.data[f"{DOMAIN}_hub_registered"] = True
        except Exception as err:
            _LOGGER.debug(
                "Failed to register Google Auth Hub static paths/views: %s", err
            )

    show_panel = bool(
        entry.options.get(CONF_SHOW_PANEL, entry.data.get(CONF_SHOW_PANEL, True))
    )
    if show_panel:
        try:
            import hashlib

            from homeassistant.components import frontend

            panel_file = (
                Path(__file__).parent / "static" / "panel" / "google-home-panel.js"
            )
            cache_key = await hass.async_add_executor_job(
                lambda: (
                    hashlib.sha256(panel_file.read_bytes()).hexdigest()[:16]
                    if panel_file.is_file()
                    else ""
                )
            )
            js_url = f"{AUTH_HUB_STATIC_PATH}/google-home-panel.js" + (
                f"?v={cache_key}" if cache_key else ""
            )

            import inspect

            from homeassistant.components import panel_custom

            if AUTH_HUB_PANEL_URL_PATH in hass.data.get("frontend_panels", {}):
                frontend.async_remove_panel(hass, AUTH_HUB_PANEL_URL_PATH)
            kwargs: dict[str, Any] = {
                "webcomponent_name": "googlehome-panel",
                "frontend_url_path": AUTH_HUB_PANEL_URL_PATH,
                "sidebar_title": AUTH_HUB_PANEL_TITLE,
                "sidebar_icon": AUTH_HUB_PANEL_ICON,
                "module_url": js_url,
                "embed_iframe": False,
                "trust_external": False,
                "require_admin": False,
                "config_panel_domain": DOMAIN,
                "handle_safe_area": True,
            }
            try:
                sig = inspect.signature(panel_custom.async_register_panel)
                if not any(
                    p.kind == inspect.Parameter.VAR_KEYWORD
                    for p in sig.parameters.values()
                ):
                    kwargs = {k: v for k, v in kwargs.items() if k in sig.parameters}
            except (TypeError, ValueError) as err:
                _LOGGER.debug(
                    "Could not inspect async_register_panel signature: %s", err
                )
            await panel_custom.async_register_panel(hass, **kwargs)
        except Exception as err:
            _LOGGER.debug("Failed to register Google Auth Hub panel: %s", err)

    if not hass.services.has_service(DOMAIN, "migrate_addon"):

        async def _handle_migrate(call: Any) -> None:
            stop = bool(call.data.get("stop_addon", True))
            for cfg in hass.config_entries.async_entries(DOMAIN):
                await async_migrate_legacy_addon_session(hass, cfg, stop_addon=stop)

        async def _handle_export_findmy(call: Any) -> None:
            for cfg in hass.config_entries.async_entries(DOMAIN):
                merged = {**cfg.data, **cfg.options}
                email = str(merged.get(CONF_USERNAME, ""))
                token = str(merged.get(CONF_MASTER_TOKEN, ""))
                shared = str(
                    call.data.get("shared_key")
                    or merged.get(CONF_FINDMY_SHARED_KEY, "")
                )
                owner = str(
                    call.data.get("owner_key") or merged.get(CONF_FINDMY_OWNER_KEY, "")
                )
                adm = str(merged.get(CONF_FINDMY_ADM_TOKEN, ""))
                if not adm and email and token:
                    minted, _ = await hass.async_add_executor_job(
                        exchange_adm_token_sync, email, token
                    )
                    if minted:
                        adm = minted
                bundle = validate_findmy_bundle(email, token, shared, adm, owner)
                if bundle["ready"]:
                    await async_deploy_findmy_secrets(hass, bundle["bundle"])

        hass.services.async_register(DOMAIN, "migrate_addon", _handle_migrate)
        hass.services.async_register(
            DOMAIN, "export_findmy_secrets", _handle_export_findmy
        )


def async_unload_auth_hub(hass: HomeAssistant) -> None:
    """Remove Auth Hub panel when no config entries remain."""
    if not hass.data.get(DOMAIN):
        try:
            from homeassistant.components import frontend

            from .const import AUTH_HUB_PANEL_URL_PATH

            frontend.async_remove_panel(hass, AUTH_HUB_PANEL_URL_PATH)
        except Exception as err:
            _LOGGER.debug("Failed to remove Google Auth Hub panel on unload: %s", err)
