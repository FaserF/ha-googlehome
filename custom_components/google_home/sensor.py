"""Sensor platform for Google Home."""

from __future__ import annotations

import logging
from datetime import datetime
from typing import TYPE_CHECKING

try:
    import probatio as vol
except ImportError:
    import voluptuous as vol  # type: ignore[no-redef]
from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_platform
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .cloud_coordinator import GoogleHomeCloudDataUpdateCoordinator
from .const import (
    ALARM_AND_TIMER_ID_LENGTH,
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
from .models import (
    GoogleHomeAlarm,
    GoogleHomeAlarmStatus,
    GoogleHomeDevice,
    GoogleHomeTimer,
    GoogleHomeTimerStatus,
)

if TYPE_CHECKING:
    from .coordinator import GoogleHomeDataUpdateCoordinator
    from .types import (
        AlarmsAttributes,
        GoogleHomeAlarmDict,
        GoogleHomeTimerDict,
        TimersAttributes,
    )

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


class GoogleHomeAlarmsSensor(GoogleHomeBaseEntity, SensorEntity):
    """Google Home Alarms sensor."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP

    @property
    def icon(self) -> str:
        """Return dynamic icon based on active alarm status."""
        return "mdi:alarm-check" if self.native_value is not None else "mdi:alarm-off"

    async def async_reboot_device(self) -> None:
        """Service call to reboot device."""
        device = self.get_device()
        if device is None:
            _LOGGER.error("Device %s is not found.", self.device_name)
            return

        await self.client.reboot_device(device=device)

    async def async_refresh_devices(self) -> None:
        """Service call to refresh coordinator data."""
        await self.coordinator.async_request_refresh()

    @property
    def label(self) -> str:
        """Label to use for name and unique id."""
        return "alarms"

    @property
    def native_value(self) -> datetime | None:
        """Return next alarm datetime (or None if none set)."""
        device = self.get_device()
        if not device:
            return None
        next_alarm = device.get_next_alarm()
        return (
            next_alarm.date_time
            if next_alarm
            and next_alarm.status
            not in (GoogleHomeAlarmStatus.INACTIVE, GoogleHomeAlarmStatus.MISSED)
            else None
        )

    @property
    def extra_state_attributes(self) -> AlarmsAttributes:
        """Return the state attributes."""
        device = self.get_device()
        attrs: dict[str, object] = {
            "alarms": self._get_alarms_data(),
        }
        next_status = self._get_next_alarm_status()
        if next_status and next_status.lower() != "none":
            attrs["next_alarm_status"] = next_status
        alarm_vol = self._get_alarm_volume()
        if alarm_vol is not None:
            attrs["alarm_volume"] = alarm_vol
        if device:
            if device.booted_at:
                attrs["booted_at"] = device.booted_at.isoformat()
            if device.uptime_seconds is not None:
                attrs["uptime_seconds"] = device.uptime_seconds
            if device.get_wifi_ssid():
                attrs["wifi_ssid"] = device.get_wifi_ssid()
            if device.get_wifi_rssi() is not None:
                attrs["wifi_signal_strength_dbm"] = device.get_wifi_rssi()
            if device.wifi_bssid:
                attrs["wifi_bssid"] = device.wifi_bssid
            if device.ip_address:
                attrs["ip_address"] = device.ip_address
            if device.mac_address:
                attrs["mac_address"] = device.mac_address
            if device.structure_name:
                attrs["home"] = device.structure_name
        return attrs

    def _get_next_alarm_status(self) -> str:
        """Get next alarm status."""
        device = self.get_device()
        next_alarm = device.get_next_alarm() if device else None
        return (
            next_alarm.status.name.lower()
            if next_alarm
            else GoogleHomeAlarmStatus.NONE.name.lower()
        )

    def _get_alarm_volume(self) -> float | None:
        """Get alarm volume status."""
        device = self.get_device()
        return device.get_alarm_volume() if device else None

    def _get_alarms_data(self) -> list[GoogleHomeAlarmDict]:
        """Get alarms data as list of dictionaries."""
        device = self.get_device()
        alarms: list[GoogleHomeAlarm] = (
            device.get_sorted_alarms() if device is not None else []
        )
        return [alarm.as_dict() for alarm in alarms]

    @staticmethod
    def is_valid_alarm_id(alarm_id: str) -> bool:
        """Check if the alarm id provided is valid."""
        return (
            alarm_id.startswith("alarm/") and len(alarm_id) == ALARM_AND_TIMER_ID_LENGTH
        )

    async def async_delete_alarm(self, call: ServiceCall) -> None:
        """Service call to delete alarm on device."""
        device = self.get_device()
        if device is None:
            _LOGGER.error("Device %s is not found.", self.device_name)
            return

        alarm_id: str = call.data[SERVICE_ATTR_ALARM_ID]
        if not self.is_valid_alarm_id(alarm_id):
            _LOGGER.error("Invalid alarm ID: %s", alarm_id)
            return

        await self.client.delete_alarm_or_timer(device=device, item_to_delete=alarm_id)
        if not call.data.get(SERVICE_ATTR_SKIP_REFRESH, False):
            await self.coordinator.async_request_refresh()

    async def async_delete_all_alarms(self, call: ServiceCall) -> None:
        """Service call to delete all alarms on device."""
        device = self.get_device()
        if device is None:
            _LOGGER.error("Device %s is not found.", self.device_name)
            return

        alarms = device.get_sorted_alarms()
        alarm_ids = [alarm.alarm_id for alarm in alarms if alarm.alarm_id]
        if alarm_ids:
            await self.client.delete_alarm_or_timer(
                device=device, item_to_delete=alarm_ids
            )
            device.clear_alarms()
            self.coordinator.async_update_listeners()

        if not call.data.get(SERVICE_ATTR_SKIP_REFRESH, False):
            await self.coordinator.async_request_refresh()

    async def async_set_alarm_volume(self, call: ServiceCall) -> None:
        """Service call to set alarm volume on device."""
        device = self.get_device()
        if device is None:
            _LOGGER.error("Device %s is not found.", self.device_name)
            return

        volume: int = int(call.data["volume"])
        await self.client.update_alarm_volume(device=device, volume=volume)
        self.async_write_ha_state()

    async def async_broadcast(self, call: ServiceCall) -> None:
        """Service call to broadcast announcement on Google Home device."""
        device = self.get_device()
        if device is None:
            _LOGGER.error("Device %s is not found.", self.device_name)
            return

        message: str = str(call.data[SERVICE_ATTR_MESSAGE])
        await self.client.broadcast_message(device=device, message=message)


class GoogleHomeTimersSensor(GoogleHomeBaseEntity, SensorEntity):
    """Google Home Timers sensor."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP

    @property
    def icon(self) -> str:
        """Return dynamic icon based on active timer status."""
        return (
            "mdi:timer-outline"
            if self.native_value is not None
            else "mdi:timer-off-outline"
        )

    @property
    def label(self) -> str:
        """Label to use for name and unique id."""
        return "timers"

    @property
    def native_value(self) -> datetime | None:
        """Return next timer datetime (or None if none set)."""
        device = self.get_device()
        if not device:
            return None
        next_timer = device.get_next_timer()
        if (
            next_timer
            and next_timer.status != GoogleHomeTimerStatus.NONE
            and next_timer.date_time
        ):
            return next_timer.date_time
        return None

    @property
    def extra_state_attributes(self) -> TimersAttributes:
        """Return the state attributes."""
        device = self.get_device()
        next_timer = device.get_next_timer() if device else None
        attrs: dict[str, object] = {
            "timers": self._get_timers_data(),
        }
        next_timer_status = self._get_next_timer_status()
        if next_timer_status and next_timer_status.lower() != "none":
            attrs["next_timer_status"] = next_timer_status
        if next_timer and next_timer.remaining:
            attrs["next_timer_remaining"] = next_timer.remaining
        return attrs

    def _get_next_timer_status(self) -> str:
        """Get next timer status."""
        device = self.get_device()
        next_timer = device.get_next_timer() if device else None
        return (
            next_timer.status.name.lower()
            if next_timer
            else GoogleHomeTimerStatus.NONE.name.lower()
        )

    def _get_timers_data(self) -> list[GoogleHomeTimerDict]:
        """Get timers data as list of dictionaries."""
        device = self.get_device()
        timers: list[GoogleHomeTimer] = (
            device.get_sorted_timers() if device is not None else []
        )
        return [timer.as_dict() for timer in timers]

    @staticmethod
    def is_valid_timer_id(timer_id: str) -> bool:
        """Check if the timer id provided is valid."""
        return (
            timer_id.startswith("timer/") and len(timer_id) == ALARM_AND_TIMER_ID_LENGTH
        )

    async def async_delete_timer(self, call: ServiceCall) -> None:
        """Service call to delete timer on device."""
        device = self.get_device()
        if device is None:
            _LOGGER.error("Device %s is not found.", self.device_name)
            return

        timer_id: str = call.data[SERVICE_ATTR_TIMER_ID]
        if not self.is_valid_timer_id(timer_id):
            _LOGGER.error("Invalid timer ID: %s", timer_id)
            return

        await self.client.delete_alarm_or_timer(device=device, item_to_delete=timer_id)
        if not call.data.get(SERVICE_ATTR_SKIP_REFRESH, False):
            await self.coordinator.async_request_refresh()

    async def async_delete_all_timers(self, call: ServiceCall) -> None:
        """Service call to delete all timers on device."""
        device = self.get_device()
        if device is None:
            _LOGGER.error("Device %s is not found.", self.device_name)
            return

        timers = device.get_sorted_timers()
        timer_ids = [timer.timer_id for timer in timers if timer.timer_id]
        if timer_ids:
            await self.client.delete_alarm_or_timer(
                device=device, item_to_delete=timer_ids
            )
            device.clear_timers()
            self.coordinator.async_update_listeners()

        if not call.data.get(SERVICE_ATTR_SKIP_REFRESH, False):
            await self.coordinator.async_request_refresh()


from .sensor_cloud import (  # noqa: E402
    GoogleHomeBriefsSensor,
    GoogleHomeClockNightlightSensor,
    GoogleHomeCloudBridgeSensor,
    GoogleHomeCloudStatusSensor,
    GoogleHomeFaceLibrarySensor,
)
