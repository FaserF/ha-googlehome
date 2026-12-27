"""Tests for Google Home reauth/reconfigure menus, options reauth trigger, and translation parity."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any
from unittest.mock import AsyncMock, patch

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.google_home.addon_client import GoogleHomeAddonClient
from custom_components.google_home.const import (
    AUTH_METHOD_ADDON,
    CONF_ADDON_HOST,
    CONF_ADDON_PORT,
    CONF_ADDON_SLUG,
    CONF_AUTH_METHOD,
    CONF_MASTER_TOKEN,
    CONF_USERNAME,
    DOMAIN,
)

VALID_MASTER_TOKEN = "aas_et/" + "x" * 160
NEW_MASTER_TOKEN = "aas_et/" + "y" * 160
TEST_EMAIL = "user@example.com"


async def test_reauth_and_reconfigure_four_option_menus(
    hass: HomeAssistant, enable_custom_integrations: Any
) -> None:
    """Test 4-option reauth & reconfigure flows across active, empty, and offline states."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id=TEST_EMAIL,
        data={
            CONF_AUTH_METHOD: AUTH_METHOD_ADDON,
            CONF_USERNAME: TEST_EMAIL,
            CONF_MASTER_TOKEN: VALID_MASTER_TOKEN,
            CONF_ADDON_HOST: "605cee21-googlehome",
            CONF_ADDON_PORT: 8195,
            CONF_ADDON_SLUG: "605cee21_googlehome",
        },
    )
    entry.add_to_hass(hass)

    # 1. Reauth with active add-on session -> step_id="reauth_confirm" -> sync
    with (
        patch.object(
            GoogleHomeAddonClient,
            "async_fetch_session",
            return_value=(
                "605cee21-googlehome",
                {"master_token": NEW_MASTER_TOKEN, "email": TEST_EMAIL},
            ),
        ),
        patch(
            "custom_components.google_home.reauth_flow.GlocaltokensApiClient"
        ) as api_cls,
        patch("custom_components.google_home.async_setup_entry", return_value=True),
    ):
        api_cls.return_value.get_access_token = AsyncMock(return_value="ya29.new")
        res = await entry.start_reauth_flow(hass)
        assert res["type"] is FlowResultType.FORM
        assert res["step_id"] == "reauth_confirm"

        res = await hass.config_entries.flow.async_configure(
            res["flow_id"], user_input={"reauth_action": "sync"}
        )
        assert res["type"] is FlowResultType.ABORT
        assert res["reason"] == "reauth_successful"
        assert entry.data[CONF_MASTER_TOKEN] == NEW_MASTER_TOKEN

    # 2. Reconfigure with reachable add-on but no session -> "reauth_confirm_no_session" -> in_ha
    with (
        patch.object(
            GoogleHomeAddonClient,
            "async_fetch_session",
            return_value=("605cee21-googlehome", {"authenticated": False}),
        ),
        patch.object(
            GoogleHomeAddonClient, "async_find_supervisor_addon", return_value=None
        ),
    ):
        res = await entry.start_reconfigure_flow(hass)
        assert res["type"] is FlowResultType.FORM
        assert res["step_id"] == "reauth_confirm_no_session"

        res = await hass.config_entries.flow.async_configure(
            res["flow_id"], user_input={"reauth_action": "in_ha"}
        )
        assert res["type"] is FlowResultType.FORM
        assert res["step_id"] == "addon_login"

    # 3. Reconfigure offline -> "reauth_confirm_offline" -> manual token -> reconfigure_successful
    with (
        patch.object(
            GoogleHomeAddonClient, "async_fetch_session", return_value=(None, None)
        ),
        patch.object(
            GoogleHomeAddonClient, "async_find_supervisor_addon", return_value=None
        ),
        patch.object(GoogleHomeAddonClient, "async_push_token", return_value=False),
        patch(
            "custom_components.google_home.config_flow.GlocaltokensApiClient"
        ) as api_cls,
        patch(
            "custom_components.google_home.reauth_flow.GlocaltokensApiClient", api_cls
        ),
        patch("custom_components.google_home.async_setup_entry", return_value=True),
    ):
        api_cls.return_value.get_access_token = AsyncMock(return_value="ya29.manual")
        res = await entry.start_reconfigure_flow(hass)
        assert res["type"] is FlowResultType.FORM
        assert res["step_id"] == "reauth_confirm_offline"

        res = await hass.config_entries.flow.async_configure(
            res["flow_id"], user_input={"reauth_action": "manual"}
        )
        assert res["step_id"] == "token"

        res = await hass.config_entries.flow.async_configure(
            res["flow_id"],
            user_input={
                CONF_USERNAME: TEST_EMAIL,
                CONF_MASTER_TOKEN: VALID_MASTER_TOKEN,
            },
        )
        assert res["type"] is FlowResultType.ABORT
        assert res["reason"] == "reconfigure_successful"
        assert entry.data[CONF_MASTER_TOKEN] == VALID_MASTER_TOKEN


async def test_options_flow_trigger_reauth(
    hass: HomeAssistant, enable_custom_integrations: Any
) -> None:
    """Test options flow checkbox starts reauth cleanly without errors."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id=TEST_EMAIL,
        data={CONF_USERNAME: TEST_EMAIL, CONF_MASTER_TOKEN: VALID_MASTER_TOKEN},
    )
    entry.add_to_hass(hass)

    with (
        patch.object(
            GoogleHomeAddonClient, "async_fetch_session", return_value=(None, None)
        ),
        patch.object(
            GoogleHomeAddonClient, "async_find_supervisor_addon", return_value=None
        ),
        patch(
            "custom_components.google_home.options_flow.GoogleHomeCloudClient",
            side_effect=Exception("skip"),
        ),
        patch(
            "custom_components.google_home.options_flow.GlocaltokensApiClient"
        ) as api_cls,
    ):
        api_cls.return_value.async_get_available_homes = AsyncMock(return_value={})
        res = await hass.config_entries.options.async_init(entry.entry_id)
        assert res["type"] is FlowResultType.FORM
        assert res["step_id"] == "init"

        res = await hass.config_entries.options.async_configure(
            res["flow_id"], user_input={"trigger_reauth": True}
        )
        assert res["type"] is FlowResultType.ABORT
        assert res["reason"] == "reauth_started"
        await hass.async_block_till_done()
        active_flows = hass.config_entries.flow.async_progress_by_handler(DOMAIN)
        assert any(
            flow["context"].get("source") == config_entries.SOURCE_REAUTH
            and flow["context"].get("entry_id") == entry.entry_id
            for flow in active_flows
        )


def test_translations_en_de_and_strings_key_parity() -> None:
    """Verify strings.json, translations/en.json, and translations/de.json share identical keys."""
    base = Path(__file__).resolve().parent.parent / "custom_components" / "google_home"

    def _flatten(obj: dict[str, Any], prefix: str = "") -> set[str]:
        out: set[str] = set()
        for key, val in obj.items():
            full = f"{prefix}.{key}" if prefix else key
            if isinstance(val, dict) and val:
                out |= _flatten(val, full)
            else:
                out.add(full)
        return out

    strings_keys = _flatten(
        json.loads((base / "strings.json").read_text(encoding="utf-8"))
    )
    en_keys = _flatten(
        json.loads((base / "translations" / "en.json").read_text(encoding="utf-8"))
    )
    de_keys = _flatten(
        json.loads((base / "translations" / "de.json").read_text(encoding="utf-8"))
    )

    assert strings_keys == en_keys
    assert strings_keys == de_keys
    for required in (
        "config.step.addon_ingress.title",
        "config.step.reauth_confirm.data.reauth_action",
        "config.step.reauth_confirm_no_session.data.reauth_action",
        "config.step.reauth_confirm_offline.data.reauth_action",
        "config.error.addon_no_session",
        "config.abort.reconfigure_successful",
        "options.step.init.data.trigger_reauth",
        "options.abort.reauth_started",
        "selector.reauth_action.options.sync",
        "selector.reauth_action.options.in_ha",
        "selector.reauth_action.options.ingress",
        "selector.reauth_action.options.manual",
    ):
        assert required in strings_keys
