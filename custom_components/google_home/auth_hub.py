"""Native Google Auth Hub & Find My Device token management for ha-googlehome."""

from __future__ import annotations

import json
import logging
import os
import re
from pathlib import Path
from typing import TYPE_CHECKING, Any

import aiohttp
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import (
    CONF_FINDMY_ADM_TOKEN,
    CONF_FINDMY_OWNER_KEY,
    CONF_FINDMY_SHARED_KEY,
    CONF_MASTER_TOKEN,
    CONF_USERNAME,
    LEGACY_GOOGLEHOME_ADDON_SLUGS,
)

if TYPE_CHECKING:
    from homeassistant.config_entries import ConfigEntry
    from homeassistant.core import HomeAssistant

_LOGGER = logging.getLogger(__package__)

ADM_CLIENT_SIG = "38918a453d07199354f8b19af05ec6562ced5788"
ADM_APP_ID = "com.google.android.apps.adm"
ADM_SERVICE = "oauth2:https://www.googleapis.com/auth/android_device_manager"
GMS_APP_ID = "com.google.android.gms"
OAUTHLOGIN_SERVICE = "oauth2:https://www.google.com/accounts/OAuthLogin"
DEFAULT_ANDROID_ID = "android-701ab861a7be"
_HEX_64_RE = re.compile(r"^[0-9a-f]{64}$")
SUPERVISOR_URL = "http://supervisor"


def normalize_shared_key(raw: str | None) -> str | None:
    """Normalize and validate a 32-byte (64-hex-char) Find My shared_key."""
    if not isinstance(raw, str):
        return None
    cleaned = "".join(raw.split()).lower()
    if cleaned.startswith("0x"):
        cleaned = cleaned[2:]
    return cleaned if _HEX_64_RE.fullmatch(cleaned) else None


def _strip_secret(value: str | None) -> str:
    if not isinstance(value, str):
        return ""
    return "".join(value.split())


def verify_master_token_sync(email: str, master_token: str) -> tuple[bool, str]:
    """Verify master_token against Google OAuth endpoint synchronously."""
    import gpsoauth

    res = gpsoauth.perform_oauth(
        email=email,
        master_token=master_token,
        android_id=DEFAULT_ANDROID_ID,
        service=OAUTHLOGIN_SERVICE,
        app=GMS_APP_ID,
        client_sig=ADM_CLIENT_SIG,
    )
    if isinstance(res, dict) and res.get("Auth"):
        return True, "Master Token verified successfully against Google."
    err = (
        res.get("Error", "Invalid or expired token")
        if isinstance(res, dict)
        else "Unknown error"
    )
    return False, f"Google rejected token: {err}"


def exchange_oauth_token_sync(email: str, oauth_token: str) -> tuple[str | None, str]:
    """Exchange an EmbeddedSetup oauth_token cookie for a Google Master Token (aas_et/...)."""
    import gpsoauth

    res = gpsoauth.exchange_token(
        email=email,
        token=oauth_token,
        android_id=DEFAULT_ANDROID_ID,
    )
    if isinstance(res, dict) and res.get("Token"):
        return str(res["Token"]), "Master Token generated from OAuth token."
    err = (
        res.get("Error", "Failed to exchange OAuth token")
        if isinstance(res, dict)
        else "Unknown error"
    )
    return None, f"OAuth token exchange failed: {err}"


def exchange_adm_token_sync(email: str, master_token: str) -> tuple[str | None, str]:
    """Mint an Android Device Manager (Find My) OAuth token from a master_token."""
    import gpsoauth

    res = gpsoauth.perform_oauth(
        email=email,
        master_token=master_token,
        android_id=DEFAULT_ANDROID_ID,
        service=ADM_SERVICE,
        app=ADM_APP_ID,
        client_sig=ADM_CLIENT_SIG,
    )
    if isinstance(res, dict) and res.get("Auth"):
        return str(res["Auth"]), "ADM token minted successfully."
    err = (
        res.get("Error", "Failed to mint ADM token")
        if isinstance(res, dict)
        else "Unknown error"
    )
    return None, f"ADM token exchange failed: {err}"


def validate_findmy_bundle(
    email: str | None,
    master_token: str | None,
    shared_key: str | None,
    adm_token: str | None = None,
    owner_key: str | None = None,
) -> dict[str, Any]:
    """Validate credentials against BSkando/GoogleFindMy-HA v1.9+ requirements."""
    clean_email = (email or "").strip()
    clean_aas = _strip_secret(master_token)
    clean_shared = normalize_shared_key(shared_key)
    clean_adm = _strip_secret(adm_token)
    clean_owner = _strip_secret(owner_key)

    checks = {
        "email": bool(clean_email and "@" in clean_email),
        "aas_token": bool(clean_aas.startswith("aas_et/")),
        "adm_token": bool(clean_adm),
        "shared_key": bool(clean_shared),
    }
    missing = [k for k, ok in checks.items() if not ok]
    bundle: dict[str, Any] = {
        "email": clean_email,
        "aas_token": clean_aas,
        "android_id": DEFAULT_ANDROID_ID,
    }
    if clean_adm:
        bundle["adm_token"] = clean_adm
    if clean_shared:
        bundle["shared_key"] = clean_shared
    if clean_owner:
        bundle["owner_key"] = clean_owner

    return {
        "ready": len(missing) == 0,
        "checks": checks,
        "missing": missing,
        "bundle": bundle,
    }


def _write_secrets_sync(path: Path, bundle: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(bundle, indent=2), encoding="utf-8")
    tmp.replace(path)


async def async_sync_googlefindmy_entries(
    hass: HomeAssistant,
    email: str,
    master_token: str,
) -> int:
    """Update googlefindmy ConfigEntry credentials directly and clear auth_expired repairs."""
    from homeassistant.helpers import issue_registry as ir

    clean_email = email.strip()
    clean_aas = _strip_secret(master_token)
    if not clean_email or not clean_aas:
        return 0
    updated = 0
    for fm_entry in hass.config_entries.async_entries("googlefindmy"):
        new_data = {
            **fm_entry.data,
            "aas_token": clean_aas,
            "google_email": clean_email,
        }
        if new_data != dict(fm_entry.data):
            hass.config_entries.async_update_entry(fm_entry, data=new_data)
        ir.async_delete_issue(hass, "googlefindmy", f"auth_expired_{fm_entry.entry_id}")
        updated += 1
    return updated


async def async_deploy_findmy_secrets(
    hass: HomeAssistant,
    bundle: dict[str, Any],
) -> str:
    """Atomically write GoogleFindMy-HA Auth/secrets.json and sync ConfigEntries."""
    target = Path(
        hass.config.path("custom_components", "googlefindmy", "Auth", "secrets.json")
    )
    await hass.async_add_executor_job(_write_secrets_sync, target, bundle)
    if bundle.get("email") and bundle.get("aas_token"):
        await async_sync_googlefindmy_entries(
            hass, str(bundle["email"]), str(bundle["aas_token"])
        )
    return str(target)


def _supervisor_headers() -> dict[str, str]:
    token = os.environ.get("SUPERVISOR_TOKEN", "")
    return (
        {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
        if token
        else {}
    )


async def async_detect_legacy_googlehome_addon(
    session: aiohttp.ClientSession,
) -> dict[str, Any]:
    """Check if the deprecated googlehome add-on is installed/running."""
    headers = _supervisor_headers()
    if headers:
        for slug in LEGACY_GOOGLEHOME_ADDON_SLUGS:
            try:
                async with session.get(
                    f"{SUPERVISOR_URL}/addons/{slug}/info",
                    headers=headers,
                    timeout=aiohttp.ClientTimeout(total=8),
                ) as resp:
                    if resp.status != 200:
                        continue
                    payload = await resp.json()
                    info = payload.get("data") or {}
                    if info.get("version"):
                        return {
                            "found": True,
                            "slug": slug,
                            "running": info.get("state") == "started",
                            "hostname": info.get("hostname") or slug.replace("_", "-"),
                            "port": info.get("ingress_port") or 8195,
                        }
            except aiohttp.ClientError:
                continue
    return {"found": False, "slug": "", "running": False, "hostname": "", "port": 8195}


async def async_migrate_legacy_addon_session(
    hass: HomeAssistant,
    entry: ConfigEntry,
    stop_addon: bool = True,
) -> dict[str, Any]:
    """Import session.json from running Google Auth Hub add-on and stop it."""
    session = async_get_clientsession(hass)
    addon = await async_detect_legacy_googlehome_addon(session)
    imported_data: dict[str, Any] = {}

    if addon["found"] and addon["running"] and addon["hostname"]:
        url = f"http://{addon['hostname']}:{addon['port']}/api/v1/session"
        try:
            async with session.get(url, timeout=aiohttp.ClientTimeout(total=8)) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    if isinstance(data, dict):
                        imported_data = data
        except aiohttp.ClientError as err:
            _LOGGER.debug("Could not fetch %s: %s", url, err)

    if not imported_data:

        def _read_legacy_session() -> dict[str, Any]:
            for base in (
                Path("/config/.migrated_addons"),
                Path("/addon_configs"),
                Path("/config/addon_configs"),
            ):
                if not base.exists():
                    continue
                for path in base.glob("*googlehome*/session.json"):
                    try:
                        data = json.loads(path.read_text(encoding="utf-8"))
                        if isinstance(data, dict):
                            return data
                    except (OSError, json.JSONDecodeError):
                        continue
            return {}

        imported_data = await hass.async_add_executor_job(_read_legacy_session)

    updated_options = dict(entry.options)
    if imported_data.get("email"):
        updated_options.setdefault(CONF_USERNAME, imported_data["email"])
    if imported_data.get("master_token"):
        updated_options[CONF_MASTER_TOKEN] = imported_data["master_token"]
    if imported_data.get("findmy_adm_token"):
        updated_options[CONF_FINDMY_ADM_TOKEN] = imported_data["findmy_adm_token"]
    if imported_data.get("findmy_shared_key"):
        updated_options[CONF_FINDMY_SHARED_KEY] = imported_data["findmy_shared_key"]
    if imported_data.get("findmy_owner_key"):
        updated_options[CONF_FINDMY_OWNER_KEY] = imported_data["findmy_owner_key"]

    if updated_options != dict(entry.options):
        hass.config_entries.async_update_entry(entry, options=updated_options)

    stopped = False
    uninstalled = False
    if stop_addon and addon["found"] and addon["slug"]:
        headers = _supervisor_headers()
        if headers:
            try:
                if addon["running"]:
                    async with session.post(
                        f"{SUPERVISOR_URL}/addons/{addon['slug']}/stop",
                        headers=headers,
                        timeout=aiohttp.ClientTimeout(total=15),
                    ) as resp:
                        stopped = resp.status == 200
                async with session.post(
                    f"{SUPERVISOR_URL}/addons/{addon['slug']}/uninstall",
                    headers=headers,
                    timeout=aiohttp.ClientTimeout(total=30),
                ) as uninst_resp:
                    uninstalled = uninst_resp.status == 200
            except aiohttp.ClientError as err:
                _LOGGER.warning(
                    "Failed to stop/uninstall legacy googlehome add-on: %s", err
                )

    return {
        "found": addon["found"],
        "slug": addon["slug"],
        "imported": bool(imported_data),
        "stopped": stopped,
        "uninstalled": uninstalled,
    }
