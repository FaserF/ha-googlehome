"""Tests for native Google Auth Hub absorption in ha-googlehome."""

from __future__ import annotations

from pathlib import Path
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from custom_components.google_home.auth_hub import (
    async_deploy_findmy_secrets,
    async_migrate_legacy_addon_session,
    normalize_shared_key,
    validate_findmy_bundle,
)


def test_normalize_shared_key() -> None:
    """Test 64-hex shared key normalization."""
    valid = "0x" + "A" * 64
    assert normalize_shared_key(valid) == "a" * 64
    assert normalize_shared_key("invalid") is None


def test_validate_findmy_bundle() -> None:
    """Test GoogleFindMy-HA v1.9+ bundle validation."""
    res = validate_findmy_bundle(
        email="user@gmail.com",
        master_token="aas_et/testtoken",
        shared_key="b" * 64,
        adm_token="adm_tok",
    )
    assert res["ready"] is True
    assert res["missing"] == []
    assert res["bundle"]["email"] == "user@gmail.com"


@pytest.mark.asyncio
async def test_deploy_findmy_secrets(tmp_path: Path) -> None:
    """Test atomic deployment of GoogleFindMy-HA secrets.json."""
    hass = MagicMock()
    hass.config.path = MagicMock(return_value=str(tmp_path / "Auth" / "secrets.json"))

    async def _run_job(fn, *args):
        return fn(*args)

    hass.async_add_executor_job = AsyncMock(side_effect=_run_job)
    out = await async_deploy_findmy_secrets(hass, {"email": "user@gmail.com"})
    assert Path(out).exists()
    assert "user@gmail.com" in Path(out).read_text(encoding="utf-8")


@pytest.mark.asyncio
async def test_migrate_legacy_addon_session() -> None:
    """Test migrating session.json from running googlehome add-on and stopping it."""
    hass = MagicMock()
    hass.config_entries = MagicMock()
    entry = MagicMock()
    entry.options = {}

    session = MagicMock()
    resp_get = MagicMock()
    resp_get.status = 200
    resp_get.json = AsyncMock(
        return_value={
            "email": "user@gmail.com",
            "master_token": "aas_et/abc",
            "findmy_adm_token": "adm_1",
            "findmy_shared_key": "c" * 64,
        }
    )
    cm_get = MagicMock()
    cm_get.__aenter__ = AsyncMock(return_value=resp_get)
    cm_get.__aexit__ = AsyncMock(return_value=False)

    resp_post = MagicMock()
    resp_post.status = 200
    cm_post = MagicMock()
    cm_post.__aenter__ = AsyncMock(return_value=resp_post)
    cm_post.__aexit__ = AsyncMock(return_value=False)

    session.get = MagicMock(return_value=cm_get)
    session.post = MagicMock(return_value=cm_post)

    with (
        patch(
            "custom_components.google_home.auth_hub.async_get_clientsession",
            return_value=session,
        ),
        patch(
            "custom_components.google_home.auth_hub.async_detect_legacy_googlehome_addon",
            new=AsyncMock(
                return_value={
                    "found": True,
                    "slug": "edfe50eb_googlehome",
                    "running": True,
                    "hostname": "edfe50eb-googlehome",
                    "port": 8195,
                }
            ),
        ),
        patch.dict("os.environ", {"SUPERVISOR_TOKEN": "sup"}),
    ):
        res = await async_migrate_legacy_addon_session(hass, entry, stop_addon=True)

    assert res["found"] is True
    assert res["imported"] is True
    assert res["stopped"] is True
    hass.config_entries.async_update_entry.assert_called_once()
