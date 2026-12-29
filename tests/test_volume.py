# mypy: ignore-errors
"""Regressions for startup media volume sources and delayed Google Cast states."""

import threading
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from homeassistant.core import HomeAssistant

from custom_components.google_home.api import GlocaltokensApiClient
from custom_components.google_home.const import (
    API_ENDPOINT_ALARM_VOLUME,
    JSON_ALARM_VOLUME,
)
from custom_components.google_home.exceptions import DeviceConnectionError
from custom_components.google_home.models import GoogleHomeDevice
from custom_components.google_home.volume import (
    read_volume_percentage,
    volume_percentage,
)
from tests.test_volume_cast_priority import volume_entity  # noqa: F401


@pytest.mark.parametrize(
    "payload, expected",
    [
        ({"volume": 0}, 0),
        ({"level": 1}, 100),
        ({"current_volume": 0.23}, 23),
        ({"volume": 55}, 55),
        ({"volume": {"level": 0.55}}, 55),
        ({"volume": None, "current_volume": 0.55}, 55),
        ({"volume": "bad", "level": "0.55"}, 55),
        ({"volume": True}, None),
        ({"volume": -1}, None),
        ({"volume": float("nan")}, None),
        ({"volume": float("inf")}, None),
        ({"volume": 101}, None),
        ({}, None),
        (None, None),
    ],
)
def test_local_volume_payloads(payload, expected):
    """Accept supported response shapes and reject unusable telemetry."""
    assert read_volume_percentage(payload) == expected


def test_restored_one_percent_is_not_scaled_as_normalized_volume():
    """Restored slider values are already percentages, including values <= 1."""
    assert volume_percentage("1", normalized=False) == 1
    assert volume_percentage(1, normalized=True) == 100


@pytest.fixture
def device():
    return GoogleHomeDevice("speaker", "Kitchen", "synthetic", "192.0.2.10")


@pytest.fixture
def local_client():
    """Mock only transport; exercise the real endpoint and response selection."""
    client = object.__new__(GlocaltokensApiClient)
    for name in (
        "get_alarm_volume",
        "get_do_not_disturb",
        "get_night_mode_settings",
        "get_bluetooth_status",
        "get_eureka_info",
    ):
        setattr(client, name, AsyncMock(return_value={}))
    client.get_alarms_and_timers = AsyncMock(return_value={JSON_ALARM_VOLUME: 0.65})
    client._request = AsyncMock(return_value=None)
    client.get_direct_device_volume = AsyncMock(return_value=None)
    return client


@pytest.mark.asyncio
async def test_current_volume_key_reaches_device_model(local_client, device):
    local_client._request.return_value = {"current_volume": 0.23}
    await local_client.update_device_data(device)
    assert device.get_device_volume() == 23
    assert device.get_alarm_volume() == 65
    assert device.device_volume_source == "local_api"


@pytest.mark.asyncio
@pytest.mark.parametrize("setup", [{}, {"tos_accepted": True}, {"tos_accepted": "yes"}])
async def test_cast_identity_is_read_independently_of_setup_consent(
    local_client, device, setup
):
    """A real Cast UUID must not be discarded when unrelated setup metadata is absent."""
    local_client.get_eureka_info.return_value = {
        "ssdp_udn": "uuid:11111111-2222-3333-4444-555555555555",
        "setup": setup,
    }
    await local_client.update_device_data(device)
    assert device.cast_uuid == "11111111222233334444555555555555"


@pytest.mark.asyncio
async def test_media_endpoint_fallback_never_uses_alarm_volume(local_client, device):
    async def request(method, device, endpoint):
        return {"volume": 0.65} if endpoint == API_ENDPOINT_ALARM_VOLUME else None

    local_client._request.side_effect = request
    assert await local_client.get_current_device_volume(device) is None
    assert all(
        call.args[2] != API_ENDPOINT_ALARM_VOLUME
        for call in local_client._request.call_args_list
    )


@pytest.mark.asyncio
async def test_failed_endpoint_does_not_skip_remaining_media_endpoints(
    local_client, device
):
    local_client._request.side_effect = [
        DeviceConnectionError("unreachable"),
        {"level": 0.23},
    ]
    assert await local_client.get_current_device_volume(device) == {"level": 0.23}
    assert local_client._request.call_count == 2


@pytest.mark.asyncio
async def test_invalid_payload_does_not_skip_remaining_endpoints(local_client, device):
    local_client._request.side_effect = [{"volume": "bad"}, {"current_volume": 0}]
    assert await local_client.get_current_device_volume(device) == {"current_volume": 0}


@pytest.mark.asyncio
async def test_eureka_is_fallback_and_cannot_overwrite_valid_zero(local_client, device):
    local_client._request.return_value = {"volume": 0}
    local_client.get_eureka_info.return_value = {"audio": {"volume": 0.70}}
    await local_client.update_device_data(device)
    assert device.get_device_volume() == 0
    assert device.device_volume_source == "local_api"
    local_client.get_direct_device_volume.assert_not_called()


@pytest.mark.asyncio
async def test_eureka_refreshes_previous_value_when_media_endpoints_fail(
    local_client, device
):
    device.set_device_volume(10)
    local_client.get_eureka_info.return_value = {"audio": {"current_volume": 0.70}}
    await local_client.update_device_data(device)
    assert device.get_device_volume() == 70
    assert device.device_volume_source == "eureka_audio"
    local_client.get_direct_device_volume.assert_not_called()


@pytest.mark.asyncio
async def test_direct_cast_refreshes_volume_each_poll_when_http_has_no_reading(
    local_client, device
):
    local_client.get_direct_device_volume.side_effect = [56, 21]
    await local_client.update_device_data(device)
    assert device.get_device_volume() == 56
    assert device.device_volume_source == "cast_direct"
    await local_client.update_device_data(device)
    assert device.get_device_volume() == 21
    assert local_client.get_direct_device_volume.call_count == 2


@pytest.mark.asyncio
async def test_failed_direct_poll_discards_stale_media_volume(local_client, device):
    device.set_device_volume(56, source="cast_direct")
    await local_client.update_device_data(device)
    assert device.get_device_volume() is None
    assert device.device_volume_source is None


@pytest.mark.asyncio
async def test_local_http_failure_does_not_prevent_direct_cast(local_client, device):
    local_client.get_alarms_and_timers.side_effect = DeviceConnectionError(
        "HTTP unavailable"
    )
    local_client.get_direct_device_volume.return_value = 56
    await local_client.update_device_data(device)
    assert device.get_device_volume() == 56
    assert device.device_volume_source == "cast_direct"


@pytest.mark.asyncio
async def test_direct_cast_does_not_require_a_google_auth_token(local_client, device):
    device.auth_token = None
    local_client.get_direct_device_volume.return_value = 56
    await local_client.update_device_data(device)
    assert device.get_device_volume() == 56
    local_client.get_alarms_and_timers.assert_not_called()


@pytest.mark.asyncio
async def test_direct_reader_error_does_not_discard_other_device_data(
    local_client, device
):
    device.cast_uuid = "11111111222233334444555555555555"
    device.set_device_volume(56, source="cast_direct")
    del local_client.get_direct_device_volume
    local_client.hass = SimpleNamespace(
        async_add_executor_job=AsyncMock(side_effect=RuntimeError("reader failure"))
    )
    await local_client.update_device_data(device)
    assert device.get_alarm_volume() == 65
    assert device.get_device_volume() is None
    assert device.direct_cast_status == "unavailable"


@pytest.mark.asyncio
async def test_direct_cast_runs_off_event_loop_without_cast_entities(
    hass: HomeAssistant,
    local_client,
    volume_entity,  # noqa: F811
    device,
):
    """Exercise API -> real HA executor -> receiver reader -> volume slider."""
    entity, states, _ = volume_entity
    assert states == {}
    device.cast_uuid = "11111111222233334444555555555555"
    local_client.hass = hass
    del local_client.get_direct_device_volume
    event_loop_thread = threading.get_ident()
    connection = MagicMock()

    def receiver_status():
        controller = connection.register_handler.call_args.args[0]
        controller.receive_message(
            None, {"type": "RECEIVER_STATUS", "status": {"volume": {"level": 0.56}}}
        )

    connection.start.side_effect = receiver_status

    def factory(*args, **kwargs):
        assert threading.get_ident() != event_loop_thread
        return connection

    with patch(
        "custom_components.google_home.local_cast.Chromecast", side_effect=factory
    ):
        await local_client.update_device_data(device)
    assert entity.native_value == 56
    attrs = entity.extra_state_attributes
    assert attrs["volume_source"] == "cast_direct"
    assert attrs["direct_cast_status"] == "ready"
    assert attrs.get("cast_volume") is None
    assert attrs.get("media_player_entity_id") is None
    assert attrs["local_volume"] == 56
    connection.disconnect.assert_called_once()


@pytest.mark.asyncio
async def test_failed_volume_write_does_not_change_live_cache(local_client, device):
    device.set_device_volume(23)
    local_client.set_device_volume = AsyncMock(return_value=None)
    await local_client.update_device_volume(device, 55)
    assert device.get_device_volume() == 23
