"""Unit tests for Google Home Cloud climate entity state parsing (#90)."""

from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import MagicMock

from homeassistant.components.climate import HVACMode

from custom_components.google_home.climate import GoogleHomeCloudClimate
from custom_components.google_home.cloud_models import CloudHomeDevice
from custom_components.google_home.cloud_parser import parse_cloud_devices


def _make_entity(state: dict[str, object]) -> GoogleHomeCloudClimate:
    device = CloudHomeDevice(
        device_id="dev-1",
        name="Living Room AC",
        device_type="action.devices.types.THERMOSTAT",
        room_name="Living Room",
        structure_id="home-1",
        online=True,
        state=state,
    )
    coordinator = MagicMock()
    coordinator.get_device.return_value = device
    return GoogleHomeCloudClimate(coordinator=coordinator, device_id="dev-1")


def test_climate_returns_none_when_homegraph_omits_state() -> None:
    """Missing ambient, setpoint, and mode must return None instead of defaults."""
    entity = _make_entity({})
    assert entity.native_current_temperature is None
    assert entity.native_target_temperature is None
    assert entity.hvac_mode is None


def test_climate_reads_parsed_temperatures_and_mode() -> None:
    """Parsed state values map to temperatures and HVACMode."""
    entity = _make_entity(
        {
            "thermostatTemperatureAmbient": 22.5,
            "thermostatTemperatureSetpoint": 24.0,
            "thermostatMode": "cool",
        }
    )
    assert entity.native_current_temperature == 22.5
    assert entity.native_target_temperature == 24.0
    assert entity.hvac_mode == HVACMode.COOL


def test_parse_cloud_devices_extracts_climate_json_fields() -> None:
    """JSON-encoded climate state in message_30 populates temperature and mode."""
    item = SimpleNamespace(
        device_info=SimpleNamespace(device_id="dev-ac", agent_info=None),
        device_name="Bedroom AC",
        device_type="action.devices.types.THERMOSTAT",
        traits=["action.devices.traits.TemperatureSetting"],
        message_30='{"thermostatTemperatureAmbient": 23.5, "thermostatTemperatureSetpoint": 21.0, "thermostatMode": "cool"}',
        SerializeToString=lambda: b"home-1 dev-ac",
    )
    homegraph = SimpleNamespace(
        home=SimpleNamespace(
            home_id="home-1",
            home_name="Home",
            rooms=[],
            devices=[item],
        ),
        project_types=[],
    )
    devices, _ = parse_cloud_devices(homegraph, {"home-1": "Home"}, {}, {})
    assert len(devices) == 1
    assert devices[0].state.get("thermostatTemperatureAmbient") == 23.5
    assert devices[0].state.get("thermostatTemperatureSetpoint") == 21.0
    assert devices[0].state.get("thermostatMode") == "cool"
