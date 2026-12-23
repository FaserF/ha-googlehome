"""Sensor platform for Google Home."""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING

try:
    import probatio as vol
except ImportError:
    import voluptuous as vol  # type: ignore[no-redef]
from homeassistant.components.sensor import SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_platform
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .cloud_coordinator import GoogleHomeCloudDataUpdateCoordinator
from .const import (
    CONF_OPERATION_MODE,
    CONF_THIRD_PARTY_ENTITY_MODE,
    DATA_CLOUD_COORDINATOR,
    DATA_COORDINATOR,
    DEFAULT_THIRD_PARTY_ENTITY_MODE,
    DOMAIN,
    MODE_HYBRID,
    MODE_LOCAL,
    SERVICE_ATTR_ALARM_ID,
    SERVICE_ATTR_MESSAGE,
    SERVICE_ATTR_SKIP_REFRESH,
    SERVICE_ATTR_TIMER_ID,
    SERVICE_BROADCAST,
    SERVICE_DELETE_ALARM,
    SERVICE_DELETE_ALL_ALARMS,
    SERVICE_DELETE_ALL_TIMERS,
    SERVICE_DELETE_TIMER,
    SERVICE_REBOOT,
    SERVICE_REFRESH,
    THIRD_PARTY_MODE_READONLY,
)
from .entity import GoogleHomeBaseEntity
from .models import GoogleHomeDevice

if TYPE_CHECKING:
    from .coordinator import GoogleHomeDataUpdateCoordinator

_LOGGER: logging.Logger = logging.getLogger(__package__)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> bool:
    """Set up the Google Home sensors from a config entry."""
    entry_data = hass.data[DOMAIN].get(entry.entry_id, {})
    coordinator: GoogleHomeDataUpdateCoordinator | None = entry_data.get(
        DATA_COORDINATOR
    )

    entities: list[GoogleHomeBaseEntity] = []
    registered_device_ids: set[str] = set()

    if coordinator is not None:

        def _create_entities_for_device(
            device: GoogleHomeDevice,
        ) -> list[GoogleHomeBaseEntity]:
            registered_device_ids.add(device.device_id)
            return [
                GoogleHomeAlarmsSensor(
                    coordinator=coordinator,
                    device_id=device.device_id,
                    device_name=device.name,
                ),
                GoogleHomeTimersSensor(
                    coordinator=coordinator,
                    device_id=device.device_id,
                    device_name=device.name,
                ),
            ]

        for device in coordinator.data or []:
            entities.extend(_create_entities_for_device(device))

        @callback
        def _async_add_new_devices() -> None:
            """Add entities for devices discovered in subsequent coordinator updates."""
            new_entities: list[GoogleHomeBaseEntity] = []
            for dev in coordinator.data or []:
                if dev.device_id not in registered_device_ids:
                    new_entities.extend(_create_entities_for_device(dev))
            if new_entities:
                async_add_entities(new_entities)

        entry.async_on_unload(coordinator.async_add_listener(_async_add_new_devices))

    if entities:
        async_add_entities(entities)

    cloud_coordinator: GoogleHomeCloudDataUpdateCoordinator | None = entry_data.get(
        DATA_CLOUD_COORDINATOR
    )
    if cloud_coordinator is not None:
        cloud_registered_ids: set[str] = set()
        third_party_mode = entry.options.get(
            CONF_THIRD_PARTY_ENTITY_MODE,
            entry.data.get(
                CONF_THIRD_PARTY_ENTITY_MODE, DEFAULT_THIRD_PARTY_ENTITY_MODE
            ),
        )

        operation_mode = entry.options.get(
            CONF_OPERATION_MODE,
            entry.data.get(CONF_OPERATION_MODE, MODE_HYBRID),
        )

        registered_struct_sensor_ids: set[str] = set()

        def _create_cloud_sensor_entities() -> list[SensorEntity]:
            new_ents: list[SensorEntity] = []
            homes: dict[str, str] = {}
            if (
                hasattr(cloud_coordinator.client, "_cached_homes")
                and cloud_coordinator.client._cached_homes
            ):
                homes.update(cloud_coordinator.client._cached_homes)

            alias_map = getattr(cloud_coordinator.client, "_structure_alias_map", {})
            for dev in cloud_coordinator.data or []:
                if dev.structure_id:
                    canonical_id = alias_map.get(dev.structure_id, dev.structure_id)
                    homes.setdefault(canonical_id, dev.structure_name or "Google Home")
                if dev.is_automation_routine:
                    continue
                if dev.is_control_bridge and dev.device_id not in cloud_registered_ids:
                    cloud_registered_ids.add(dev.device_id)
                    new_ents.append(
                        GoogleHomeCloudBridgeSensor(
                            coordinator=cloud_coordinator,
                            entry_id=entry.entry_id,
                            device_id=dev.device_id,
                        )
                    )
                elif dev.device_id not in cloud_registered_ids:
                    cloud_registered_ids.add(dev.device_id)
                    is_primary = (
                        third_party_mode == THIRD_PARTY_MODE_READONLY
                        and dev.is_third_party
                    )
                    # Check if a control entity exists for this device (when not purely local mode)
                    has_control_entity = (
                        operation_mode != MODE_LOCAL
                        and (
                            not dev.is_third_party
                            or third_party_mode != THIRD_PARTY_MODE_READONLY
                        )
                        and (
                            dev.is_fan
                            or dev.is_light
                            or dev.is_switch
                            or dev.is_cover
                            or dev.is_vacuum
                            or dev.is_climate
                            or dev.is_lock
                            or dev.is_security_system
                            or dev.is_media_player
                        )
                    )
                    new_ents.append(
                        GoogleHomeCloudStatusSensor(
                            coordinator=cloud_coordinator,
                            device_id=dev.device_id,
                            as_diagnostic=not is_primary,
                            enabled_by_default=not has_control_entity,
                        )
                    )
                    # For smart clocks with secondary nightlight trait, also create a dedicated Nightlight status sensor
                    if any(
                        k in (dev.hardware_model or "").lower()
                        or k in (dev.name or "").lower()
                        for k in ("clock", "uhr", "cd-")
                    ) or "action.devices.traits.NightLight" in (dev.traits or []):
                        has_nightlight_control = operation_mode != MODE_LOCAL and (
                            not dev.is_third_party
                            or third_party_mode != THIRD_PARTY_MODE_READONLY
                        )
                        new_ents.append(
                            GoogleHomeClockNightlightSensor(
                                coordinator=cloud_coordinator,
                                device_id=dev.device_id,
                                enabled_by_default=not has_nightlight_control,
                            )
                        )

            # Deduplicate homes by structure name so only one canonical device exists per home
            name_to_canonical: dict[str, str] = {}
            for sid, sname in homes.items():
                if sname not in name_to_canonical:
                    name_to_canonical[sname] = sid
                elif len(sid) == 64 and len(name_to_canonical[sname]) != 64:
                    name_to_canonical[sname] = sid
            homes = {sid: sname for sname, sid in name_to_canonical.items()}

            # Structure-level sensors: Home Briefs (Gemini activity summaries) and Face Library (Nest Aware)
            for sid, sname in homes.items():
                if sid not in registered_struct_sensor_ids:
                    registered_struct_sensor_ids.add(sid)
                    new_ents.append(
                        GoogleHomeBriefsSensor(
                            coordinator=cloud_coordinator,
                            entry_id=entry.entry_id,
                            structure_id=sid,
                            structure_name=sname,
                        )
                    )
                    new_ents.append(
                        GoogleHomeFaceLibrarySensor(
                            coordinator=cloud_coordinator,
                            entry_id=entry.entry_id,
                            structure_id=sid,
                            structure_name=sname,
                        )
                    )

            return new_ents

        cloud_sensor_entities = _create_cloud_sensor_entities()
        if cloud_sensor_entities:
            async_add_entities(cloud_sensor_entities)

        @callback
        def _async_add_new_cloud_sensors() -> None:
            new_ents = _create_cloud_sensor_entities()
            if new_ents:
                async_add_entities(new_ents)

        entry.async_on_unload(
            cloud_coordinator.async_add_listener(_async_add_new_cloud_sensors)
        )

    # Register entity services
    platform = entity_platform.async_get_current_platform()

    platform.async_register_entity_service(
        SERVICE_DELETE_ALARM,
        {
            vol.Required(SERVICE_ATTR_ALARM_ID): cv.string,
            vol.Optional(SERVICE_ATTR_SKIP_REFRESH, default=False): cv.boolean,
        },
        GoogleHomeAlarmsSensor.async_delete_alarm,
    )

    platform.async_register_entity_service(
        SERVICE_DELETE_ALL_ALARMS,
        {
            vol.Optional(SERVICE_ATTR_SKIP_REFRESH, default=False): cv.boolean,
        },
        GoogleHomeAlarmsSensor.async_delete_all_alarms,
    )

    platform.async_register_entity_service(
        SERVICE_DELETE_TIMER,
        {
            vol.Required(SERVICE_ATTR_TIMER_ID): cv.string,
            vol.Optional(SERVICE_ATTR_SKIP_REFRESH, default=False): cv.boolean,
        },
        GoogleHomeTimersSensor.async_delete_timer,
    )

    platform.async_register_entity_service(
        SERVICE_DELETE_ALL_TIMERS,
        {
            vol.Optional(SERVICE_ATTR_SKIP_REFRESH, default=False): cv.boolean,
        },
        GoogleHomeTimersSensor.async_delete_all_timers,
    )

    platform.async_register_entity_service(
        SERVICE_REBOOT,
        {},
        GoogleHomeAlarmsSensor.async_reboot_device,
    )

    platform.async_register_entity_service(
        SERVICE_REFRESH,
        {},
        GoogleHomeAlarmsSensor.async_refresh_devices,
    )

    platform.async_register_entity_service(
        "set_alarm_volume",
        {
            vol.Required("volume"): vol.All(vol.Coerce(int), vol.Clamp(min=0, max=100)),
        },
        GoogleHomeAlarmsSensor.async_set_alarm_volume,
    )

    platform.async_register_entity_service(
        SERVICE_BROADCAST,
        {
            vol.Required(SERVICE_ATTR_MESSAGE): cv.string,
        },
        GoogleHomeAlarmsSensor.async_broadcast,
    )

    return True


from .sensor_cloud import (  # noqa: E402
    GoogleHomeBriefsSensor,
    GoogleHomeClockNightlightSensor,
    GoogleHomeCloudBridgeSensor,
    GoogleHomeCloudStatusSensor,
    GoogleHomeFaceLibrarySensor,
)
from .sensor_local import (  # noqa: E402
    GoogleHomeAlarmsSensor,
    GoogleHomeTimersSensor,
)

__all__ = [
    "GoogleHomeAlarmsSensor",
    "GoogleHomeBriefsSensor",
    "GoogleHomeClockNightlightSensor",
    "GoogleHomeCloudBridgeSensor",
    "GoogleHomeCloudStatusSensor",
    "GoogleHomeFaceLibrarySensor",
    "GoogleHomeTimersSensor",
    "async_setup_entry",
]
