"""Tests for Google Auth Hub Add-on client, hybrid auto-wake, and Trade-Republic-parity flows."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.google_home.addon_client import (
    GoogleHomeAddonClient,
    async_try_recover_token_from_addon,
)
from custom_components.google_home.const import (
    AUTH_METHOD_ADDON,
    CONF_ADDON_ACTION,
    CONF_ADDON_HOST,
    CONF_ADDON_PORT,
    CONF_ADDON_SLUG,
    CONF_AUTH_METHOD,
    CONF_MASTER_TOKEN,
    CONF_OPERATION_MODE,
    CONF_PASSWORD,
    CONF_USERNAME,
    DOMAIN,
    MODE_HYBRID,
)

VALID_MASTER_TOKEN = "aas_et/" + "x" * 160
NEW_MASTER_TOKEN = "aas_et/" + "y" * 160
TEST_EMAIL = "user@example.com"


def _make_response(
    status: int = 200, json_data: dict[str, Any] | None = None
) -> MagicMock:
    """Build an async context-manager mock aiohttp response."""
    resp = MagicMock()
    resp.status = status
    resp.json = AsyncMock(return_value=json_data or {})
    cm = MagicMock()
    cm.__aenter__ = AsyncMock(return_value=resp)
    cm.__aexit__ = AsyncMock(return_value=False)
    return cm


def _patch_glocaltokens(homes: dict[str, str] | None = None) -> Any:
    """Patch GlocaltokensApiClient across config/addon/reauth/client modules."""
    instance = MagicMock()
    instance.get_access_token = AsyncMock(return_value="ya29.access")
    instance.async_get_available_homes = AsyncMock(return_value=homes or {})
    return patch(
        "custom_components.google_home.api.GlocaltokensApiClient",
        return_value=instance,
    )


async def test_addon_client_supervisor_lookup_wake_manage_and_push(
    hass: HomeAssistant, monkeypatch: Any
) -> None:
    """Test Supervisor discovery, auto-wake polling, stop/uninstall, and token push."""
    monkeypatch.setenv("SUPERVISOR_TOKEN", "sup-secret")
    session = MagicMock()
    session.get = MagicMock(
        return_value=_make_response(
            200,
            {
                "data": {
                    "addons": [
                        {"slug": "core_ssh", "state": "started"},
                        {
                            "slug": "605cee21_googlehome",
                            "state": "stopped",
                            "name": "Google Auth Hub",
                        },
                    ]
                }
            },
        )
    )
    session.post = MagicMock(return_value=_make_response(200, {"result": "ok"}))

    client = GoogleHomeAddonClient(hass, session=session)
    found = await client.async_find_supervisor_addon()
    assert found is not None
    assert found["slug"] == "605cee21_googlehome"
    assert found["state"] == "stopped"

    with patch.object(
        client,
        "async_fetch_session",
        side_effect=[
            (None, None),
            (
                "605cee21-googlehome",
                {"master_token": VALID_MASTER_TOKEN, "email": TEST_EMAIL},
            ),
        ],
    ):
        with patch("asyncio.sleep", new=AsyncMock()):
            woken_host, woken_data = await client.async_start_addon(
                "605cee21_googlehome", wait_timeout=5.0
            )
    assert woken_host == "605cee21-googlehome"
    assert woken_data is not None
    assert woken_data["master_token"] == VALID_MASTER_TOKEN

    stopped = await client.async_manage_addon(
        "stop", preferred_slug="605cee21_googlehome"
    )
    assert stopped is True
    uninstalled = await client.async_manage_addon(
        "uninstall", preferred_slug="605cee21_googlehome"
    )
    assert uninstalled is True

    with (
        patch.object(
            client, "async_fetch_session", return_value=("605cee21-googlehome", {})
        ),
        patch.object(
            client, "async_start_auth", return_value=(200, {"success": True})
        ) as push_mock,
    ):
        pushed = await client.async_push_token(
            TEST_EMAIL, VALID_MASTER_TOKEN, "605cee21-googlehome", 8195
        )
    assert pushed is True
    push_mock.assert_awaited_once()


async def test_addon_client_fetch_session_probes_candidates(
    hass: HomeAssistant,
) -> None:
    """Test concurrent probing selects the responsive add-on host."""
    session = MagicMock()

    def _get(url: str, **kwargs: Any) -> MagicMock:
        if "605cee21-googlehome:8195" in url:
            return _make_response(
                200, {"master_token": VALID_MASTER_TOKEN, "email": TEST_EMAIL}
            )
        return _make_response(503, {})

    session.get = MagicMock(side_effect=_get)
    client = GoogleHomeAddonClient(
        hass, default_host="605cee21_googlehome", session=session
    )
    host, payload = await client.async_fetch_session()
    assert host == "605cee21-googlehome"
    assert payload is not None
    assert payload["master_token"] == VALID_MASTER_TOKEN


async def test_silent_token_recovery_from_running_addon(hass: HomeAssistant) -> None:
    """Test silent recovery updates entry when add-on has a fresher valid token."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id=TEST_EMAIL,
        data={
            CONF_AUTH_METHOD: AUTH_METHOD_ADDON,
            CONF_USERNAME: TEST_EMAIL,
            CONF_MASTER_TOKEN: VALID_MASTER_TOKEN,
            CONF_ADDON_HOST: "605cee21-googlehome",
            CONF_ADDON_PORT: 8195,
        },
        options={CONF_MASTER_TOKEN: VALID_MASTER_TOKEN},
    )
    entry.add_to_hass(hass)

    with (
        patch.object(
            GoogleHomeAddonClient,
            "async_fetch_session",
            return_value=(
                "605cee21-googlehome",
                {
                    "master_token": NEW_MASTER_TOKEN,
                    "email": TEST_EMAIL,
                    "addon_slug": "605cee21_googlehome",
                },
            ),
        ),
        patch.object(GoogleHomeAddonClient, "async_start_addon") as start_mock,
        _patch_glocaltokens(),
        patch(
            "custom_components.google_home.config_flow.GlocaltokensApiClient",
            _patch_glocaltokens().target if False else MagicMock(),
        ),
        patch(
            "custom_components.google_home.api.client.GlocaltokensApiClient",
            MagicMock(),
        )
        if False
        else _patch_glocaltokens(),
    ):
        recovered = await async_try_recover_token_from_addon(hass, entry)

    assert recovered == NEW_MASTER_TOKEN
    assert entry.data[CONF_MASTER_TOKEN] == NEW_MASTER_TOKEN
    assert entry.options[CONF_MASTER_TOKEN] == NEW_MASTER_TOKEN
    assert entry.data[CONF_ADDON_SLUG] == "605cee21_googlehome"
    start_mock.assert_not_called()

    # Mismatched email must NOT overwrite entry token
    with patch.object(
        GoogleHomeAddonClient,
        "async_fetch_session",
        return_value=(
            "605cee21-googlehome",
            {"master_token": VALID_MASTER_TOKEN, "email": "other@example.com"},
        ),
    ):
        assert await async_try_recover_token_from_addon(hass, entry) is None

    # Identical token must return None without mutating
    with patch.object(
        GoogleHomeAddonClient,
        "async_fetch_session",
        return_value=(
            "605cee21-googlehome",
            {"master_token": NEW_MASTER_TOKEN, "email": TEST_EMAIL},
        ),
    ):
        assert await async_try_recover_token_from_addon(hass, entry) is None


async def test_hassio_discovery_existing_token_to_create_entry(
    hass: HomeAssistant, enable_custom_integrations: Any
) -> None:
    """Test Supervisor discovery -> existing token -> stop add-on -> mode -> entry creation."""
    session_payload = {
        "master_token": VALID_MASTER_TOKEN,
        "email": TEST_EMAIL,
        "addon_slug": "605cee21_googlehome",
    }
    discovery_info = MagicMock()
    discovery_info.config = {
        "host": "605cee21-googlehome",
        "port": 8195,
        "slug": "605cee21_googlehome",
    }

    with (
        patch.object(
            GoogleHomeAddonClient,
            "async_fetch_session",
            return_value=("605cee21-googlehome", session_payload),
        ),
        patch.object(
            GoogleHomeAddonClient, "async_manage_addon", return_value=True
        ) as manage_mock,
        patch(
            "custom_components.google_home.addon_flow.GlocaltokensApiClient"
        ) as api_cls,
        patch(
            "custom_components.google_home.config_flow.GlocaltokensApiClient", api_cls
        ),
        patch(
            "custom_components.google_home.options_flow.GoogleHomeCloudClient",
            side_effect=Exception("skip"),
        ),
        patch("custom_components.google_home.async_setup_entry", return_value=True),
    ):
        api_cls.return_value.get_access_token = AsyncMock(return_value="ya29.tok")
        api_cls.return_value.async_get_available_homes = AsyncMock(return_value={})

        result = await hass.config_entries.flow.async_init(
            DOMAIN,
            context={"source": config_entries.SOURCE_HASSIO},
            data=discovery_info,
        )
        assert result["type"] is FlowResultType.FORM
        assert result["step_id"] == "addon_existing"

        result = await hass.config_entries.flow.async_configure(
            result["flow_id"], user_input={"existing_action": "use_existing"}
        )
        assert result["type"] is FlowResultType.FORM
        assert result["step_id"] == "addon_action"

        result = await hass.config_entries.flow.async_configure(
            result["flow_id"], user_input={CONF_ADDON_ACTION: "stop"}
        )
        manage_mock.assert_awaited_once_with(
            "stop", preferred_slug="605cee21_googlehome"
        )
        assert result["type"] is FlowResultType.FORM
        assert result["step_id"] == "mode"

        result = await hass.config_entries.flow.async_configure(
            result["flow_id"], user_input={CONF_OPERATION_MODE: MODE_HYBRID}
        )
        if result.get("step_id") == "privacy":
            schema_keys = {
                getattr(k, "schema", k) for k in result["data_schema"].schema
            }
            p_in = (
                {"privacy_accepted": True} if "privacy_accepted" in schema_keys else {}
            )
            result = await hass.config_entries.flow.async_configure(
                result["flow_id"], user_input=p_in
            )
        assert result["type"] is FlowResultType.CREATE_ENTRY
        assert result["data"][CONF_MASTER_TOKEN] == VALID_MASTER_TOKEN
        assert result["data"][CONF_ADDON_SLUG] == "605cee21_googlehome"


async def test_user_flow_auto_wakes_stopped_addon_and_handles_2fa_and_ingress(
    hass: HomeAssistant, enable_custom_integrations: Any
) -> None:
    """Test user flow auto-wakes stopped add-on, completes 2FA, and supports Ingress fallback."""
    with (
        patch.object(
            GoogleHomeAddonClient,
            "async_fetch_session",
            side_effect=[
                ("605cee21-googlehome", {}),  # initial probe in step_user hint
                (None, None),  # not reachable yet in _async_connect_addon
                (
                    "605cee21-googlehome",
                    {"master_token": VALID_MASTER_TOKEN, "email": TEST_EMAIL},
                ),
            ],
        ),
        patch.object(
            GoogleHomeAddonClient,
            "async_find_supervisor_addon",
            return_value={"slug": "605cee21_googlehome", "state": "stopped"},
        ),
        patch.object(
            GoogleHomeAddonClient,
            "async_start_addon",
            return_value=("605cee21-googlehome", {"authenticated": False}),
        ) as wake_mock,
        patch.object(
            GoogleHomeAddonClient,
            "async_start_auth",
            return_value=(
                200,
                {"success": False, "requires_2fa": True, "step": "2fa_code"},
            ),
        ),
        patch.object(
            GoogleHomeAddonClient,
            "async_get_auth_status",
            return_value={"step": "2fa_code", "two_factor": {"type": "code"}},
        ),
        patch.object(
            GoogleHomeAddonClient,
            "async_submit_2fa",
            return_value={
                "step": "success",
                "email": TEST_EMAIL,
                "master_token": VALID_MASTER_TOKEN,
            },
        ),
        patch(
            "custom_components.google_home.addon_flow.GlocaltokensApiClient"
        ) as api_cls,
        patch(
            "custom_components.google_home.config_flow.GlocaltokensApiClient", api_cls
        ),
        patch(
            "custom_components.google_home.options_flow.GoogleHomeCloudClient",
            side_effect=Exception("skip"),
        ),
        patch("custom_components.google_home.async_setup_entry", return_value=True),
    ):
        api_cls.return_value.get_access_token = AsyncMock(return_value="ya29.tok")
        api_cls.return_value.async_get_available_homes = AsyncMock(return_value={})

        res = await hass.config_entries.flow.async_init(
            DOMAIN, context={"source": config_entries.SOURCE_USER}
        )
        assert res["step_id"] == "user"

        res = await hass.config_entries.flow.async_configure(
            res["flow_id"], user_input={CONF_AUTH_METHOD: AUTH_METHOD_ADDON}
        )
        wake_mock.assert_awaited_once_with("605cee21_googlehome")
        assert res["step_id"] == "addon_login"

        res = await hass.config_entries.flow.async_configure(
            res["flow_id"],
            user_input={CONF_USERNAME: TEST_EMAIL, CONF_PASSWORD: "secret"},
        )
        assert res["step_id"] == "addon_2fa"

        # Test switching from 2FA to Ingress UI and importing captured session
        res = await hass.config_entries.flow.async_configure(
            res["flow_id"], user_input={"open_ingress": True}
        )
        assert res["step_id"] == "addon_ingress"

        res = await hass.config_entries.flow.async_configure(
            res["flow_id"], user_input={}
        )
        assert res["step_id"] == "addon_action"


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
