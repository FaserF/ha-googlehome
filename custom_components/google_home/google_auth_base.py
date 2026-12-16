"""Reusable Google Auth, FindMy Secrets & Application Credentials helpers for HA integrations."""

from __future__ import annotations

import json
import os
import re
from pathlib import Path
from typing import Any

_HEX_64_RE = re.compile(r"^[0-9a-f]{64}$")


def normalize_hex_key(raw: str | None, *, length: int = 64) -> str | None:
    """Normalize and validate a fixed-length hex key (e.g. 64-char E2EE shared_key)."""
    if not isinstance(raw, str):
        return None
    cleaned = "".join(raw.split()).lower()
    if cleaned.startswith("0x"):
        cleaned = cleaned[2:]
    if len(cleaned) != length:
        return None
    if length == 64 and not _HEX_64_RE.fullmatch(cleaned):
        return None
    if not all(ch in "0123456789abcdef" for ch in cleaned):
        return None
    return cleaned


def atomic_write_json(target: Path, payload: dict[str, Any]) -> None:
    """Atomically write JSON to disk using temp file + os.replace."""
    target.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = target.with_suffix(".tmp")
    tmp_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    os.replace(tmp_path, target)


async def async_reload_domain_entries(hass: Any, domain: str) -> dict[str, Any]:
    """Reload all ConfigEntries for a target HA domain and return status summary."""
    if hass is None:
        return {"domain": domain, "reloaded": 0, "entry_ids": []}
    entries = list(hass.config_entries.async_entries(domain))
    reloaded_ids: list[str] = []
    failed_ids: list[str] = []
    for entry in entries:
        try:
            ok = await hass.config_entries.async_reload(entry.entry_id)
            if ok:
                reloaded_ids.append(entry.entry_id)
            else:
                failed_ids.append(entry.entry_id)
        except Exception:  # noqa: BLE001
            failed_ids.append(entry.entry_id)
    return {
        "domain": domain,
        "total_entries": len(entries),
        "reloaded": len(reloaded_ids),
        "entry_ids": reloaded_ids,
        "failed_ids": failed_ids,
    }


async def async_share_google_oauth_credentials(
    hass: Any,
    client_id: str,
    client_secret: str,
    domains: tuple[str, ...] = (
        "google",
        "google_assistant_sdk",
        "google_drive",
        "google_photos",
        "youtube",
    ),
    name: str = "Shared Google Cloud OAuth2",
) -> dict[str, bool]:
    """Import a single Google Cloud OAuth2 ClientCredential across multiple HA domains."""
    results: dict[str, bool] = {}
    if hass is None or not client_id or not client_secret:
        return dict.fromkeys(domains, False)
    try:
        from homeassistant.components.application_credentials import (
            ClientCredential,
            async_import_client_credential,
        )
    except (ImportError, AttributeError):
        return dict.fromkeys(domains, False)

    for domain in domains:
        try:
            await async_import_client_credential(
                hass,
                domain,
                ClientCredential(client_id, client_secret, name=name),
            )
            results[domain] = True
        except Exception:  # noqa: BLE001
            results[domain] = False
    return results
