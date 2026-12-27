"""Tests for cast vs local media volume precedence and live state updates."""

from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from homeassistant.core import HomeAssistant

from custom_components.google_home.const import (
    DATA_CLOUD_COORDINATOR,
    DOMAIN,
)
from custom_components.google_home.entity import GoogleHomeBaseEntity
from custom_components.google_home.models import GoogleHomeDevice
from custom_components.google_home.number import (
    GoogleHomeAlarmVolumeNumber,
    GoogleHomeDeviceVolumeNumber,
)


@pytest.fixture
def device():
    return GoogleHomeDevice("speaker", "Kitchen", "synthetic", "192.0.2.10")


@pytest.fixture
def volume_entity(device):
    coordinator = MagicMock()
    coordinator.get_device.return_value = device
    coordinator.config_entry = SimpleNamespace(entry_id="entry")
    entity = GoogleHomeDeviceVolumeNumber(coordinator, device.device_id, device.name)
    entity.entity_id = "number.kitchen_volume"
    entity.hass = MagicMock()
    entity.hass.data = {}
    states = {}
    entries = {}
    entity.hass.states.async_all.side_effect = lambda domain: list(states.values())
    entity.hass.states.get.side_effect = states.get
    registry = MagicMock()
    registry.async_get.side_effect = entries.get
    with patch(
        "custom_components.google_home.number.er.async_get", return_value=registry
    ):
        yield entity, states, entries


def add_cast(
    states,
    entries,
    *,
    entity_id="media_player.kitchen",
    name="Kitchen",
    volume=0.55,
    state="idle",
    platform="cast",
    restored=False,
    device_id=None,
    unique_id="cast-speaker",
):
    states[entity_id] = SimpleNamespace(
        entity_id=entity_id,
        state=state,
        attributes={
            "friendly_name": name,
            "volume_level": volume,
            "restored": restored,
        },
    )
    entries[entity_id] = SimpleNamespace(
        platform=platform, device_id=device_id, unique_id=unique_id
    )


@pytest.mark.asyncio
async def test_restored_value_never_enters_live_cache_or_masks_cast(
    volume_entity, device
):
    entity, states, entries = volume_entity
    add_cast(states, entries)
    with (
        patch.object(GoogleHomeBaseEntity, "async_added_to_hass", new=AsyncMock()),
        patch.object(
            entity,
            "async_get_last_state",
            new=AsyncMock(return_value=SimpleNamespace(state="40")),
        ),
        patch(
            "custom_components.google_home.number.async_track_state_change_filtered"
        ) as track,
    ):
        await entity.async_added_to_hass()
    assert device.get_device_volume() is None
    assert entity.native_value == 55
    assert entity.extra_state_attributes["restored_volume"] == 40
    assert entity.extra_state_attributes["volume_source"] == "google_cast"
    assert track.call_args.args[1].domains == {"media_player"}


def test_live_cast_overrides_cached_local_and_alarm_values(volume_entity, device):
    entity, states, entries = volume_entity
    device.set_device_volume(20)
    device.set_alarm_volume(65)
    entity._restored_value = 40
    add_cast(states, entries, volume=0.55)
    assert entity.native_value == 55


def test_cast_volume_reading_does_not_require_play_media_support(volume_entity):
    """Playback command capability must not gate receiver-volume telemetry."""
    entity, states, entries = volume_entity
    add_cast(states, entries, volume=0.21)
    states["media_player.kitchen"].attributes["supported_features"] = 0
    assert entity.native_value == 21
    assert entity.extra_state_attributes["volume_source"] == "google_cast"


@pytest.mark.parametrize(
    "state,restored", [("unavailable", False), ("unknown", False), ("idle", True)]
)
def test_unavailable_or_restored_cast_cannot_override_live_local(
    volume_entity, device, state, restored
):
    entity, states, entries = volume_entity
    device.set_device_volume(23)
    add_cast(states, entries, volume=0.55, state=state, restored=restored)
    assert entity.native_value == 23
    assert entity.extra_state_attributes["volume_source"] == "local_api"


def test_alarm_volume_is_never_used_as_media_volume(volume_entity, device):
    entity, _, _ = volume_entity
    device.set_alarm_volume(65)
    assert entity.native_value is None
    entity._restored_value = 40
    assert entity.native_value == 40
    assert entity.extra_state_attributes["volume_source"] == "restored"


def test_alarm_slider_does_not_use_media_volume(volume_entity, device):
    media, _, _ = volume_entity
    alarm = GoogleHomeAlarmVolumeNumber(
        media.coordinator, device.device_id, device.name
    )
    device.set_device_volume(23)
    assert alarm.native_value is None
    alarm._restored_value = 40
    assert alarm.native_value == 40
    device.set_alarm_volume(65)
    assert alarm.native_value == 65


def test_cast_arriving_after_startup_updates_slider_without_poll(volume_entity):
    entity, states, entries = volume_entity
    entity._restored_value = 40
    entity.async_write_ha_state = MagicMock()
    assert entity.native_value == 40
    add_cast(states, entries)
    entity._async_cast_state_changed(
        SimpleNamespace(data={"entity_id": "media_player.kitchen"})
    )
    entity.async_write_ha_state.assert_called_once()
    assert entity.native_value == 55
    states.clear()
    entity._async_cast_state_changed(
        SimpleNamespace(data={"entity_id": "media_player.kitchen"})
    )
    assert entity.async_write_ha_state.call_count == 2
    assert entity.native_value == 40


def test_non_cast_and_substring_names_are_not_mistaken_for_target(volume_entity):
    entity, states, entries = volume_entity
    add_cast(
        states, entries, entity_id="media_player.kitchen_group", name="Kitchen group"
    )
    add_cast(
        states,
        entries,
        entity_id="media_player.own_cloud_entity",
        platform="google_home",
    )
    assert entity.native_value is None


def test_cloud_telemetry_is_never_used_as_local_volume(volume_entity):
    """Even a valid cloud value must not replace history on the local-only slider."""
    entity, states, entries = volume_entity
    entity._restored_value = 40
    cloud_device = SimpleNamespace(
        device_id=entity.device_id,
        name=entity.device_name,
        state={"currentVolume": 21},
    )
    entity.hass.data = {
        DOMAIN: {
            "entry": {DATA_CLOUD_COORDINATOR: SimpleNamespace(data=[cloud_device])}
        }
    }
    add_cast(
        states,
        entries,
        entity_id="media_player.office_office_display",
        name=entity.device_name,
        platform=DOMAIN,
        volume=0.21,
    )
    assert entity.native_value == 40
    assert entity.extra_state_attributes["volume_source"] == "restored"
    assert entity.extra_state_attributes["cast_status"] == "not_found"
    add_cast(states, entries, volume=0.21)
    assert entity.native_value == 21
    assert entity.extra_state_attributes["volume_source"] == "google_cast"
    assert entity.extra_state_attributes["cast_status"] == "ready"


def test_cast_uuid_matches_renamed_speaker(volume_entity, device):
    entity, states, entries = volume_entity
    device.cast_uuid = "1234-5678"
    add_cast(
        states,
        entries,
        entity_id="media_player.renamed",
        name="Renamed",
        unique_id="12345678",
    )
    assert entity.native_value == 55


def test_shared_device_matches_renamed_speaker(volume_entity):
    entity, states, entries = volume_entity
    entries[entity.entity_id] = SimpleNamespace(device_id="shared")
    add_cast(
        states,
        entries,
        entity_id="media_player.renamed",
        name="Renamed",
        device_id="shared",
    )
    assert entity.native_value == 55


def test_duplicate_cast_names_are_ambiguous_without_identity(volume_entity):
    entity, states, entries = volume_entity
    add_cast(states, entries, entity_id="media_player.one")
    add_cast(states, entries, entity_id="media_player.two")
    assert entity.native_value is None


def test_unrelated_cast_state_change_does_not_refresh_slider(volume_entity):
    entity, states, entries = volume_entity
    add_cast(states, entries)
    entity.async_write_ha_state = MagicMock()
    entity._async_cast_state_changed(
        SimpleNamespace(data={"entity_id": "media_player.other"})
    )
    entity.async_write_ha_state.assert_not_called()


@pytest.mark.asyncio
async def test_real_state_event_delivers_late_cast_reading(hass: HomeAssistant, device):
    """Exercise HA's real domain-filtered listener and its removal without network I/O."""
    coordinator = MagicMock()
    coordinator.get_device.return_value = device
    coordinator.config_entry = SimpleNamespace(entry_id="entry")
    entity = GoogleHomeDeviceVolumeNumber(coordinator, device.device_id, device.name)
    entity.entity_id = "number.kitchen_volume"
    entity.hass = hass
    entity.async_write_ha_state = MagicMock()
    removers = []
    entity.async_on_remove = removers.append
    registry = MagicMock()
    registry.async_get.side_effect = lambda eid: (
        SimpleNamespace(platform="cast", device_id=None, unique_id="cast-speaker")
        if eid == "media_player.kitchen"
        else None
    )
    with (
        patch(
            "custom_components.google_home.number.er.async_get",
            return_value=registry,
        ),
        patch.object(GoogleHomeBaseEntity, "async_added_to_hass", new=AsyncMock()),
        patch.object(
            entity,
            "async_get_last_state",
            new=AsyncMock(return_value=SimpleNamespace(state="40")),
        ),
    ):
        await entity.async_added_to_hass()
        assert entity.native_value == 40
        hass.states.async_set(
            "media_player.kitchen",
            "idle",
            {
                "friendly_name": "Kitchen",
                "volume_level": 0.55,
            },
        )
        await hass.async_block_till_done()
        entity.async_write_ha_state.assert_called_once()
        assert entity.native_value == 55
        hass.states.async_set(
            "media_player.kitchen",
            "idle",
            {"friendly_name": "Kitchen", "volume_level": 0.21},
        )
        await hass.async_block_till_done()
        assert entity.async_write_ha_state.call_count == 2
        assert entity.native_value == 21
        for remove in removers:
            remove()
        hass.states.async_set(
            "media_player.kitchen",
            "idle",
            {
                "friendly_name": "Kitchen",
                "volume_level": 0.70,
            },
        )
        await hass.async_block_till_done()
        assert entity.async_write_ha_state.call_count == 2
