"""Local alarm and timer sensor entities for Google Home."""

from __future__ import annotations

import logging
from datetime import datetime
from typing import TYPE_CHECKING

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.core import ServiceCall

from .const import (
    ALARM_AND_TIMER_ID_LENGTH,
    SERVICE_ATTR_ALARM_ID,
    SERVICE_ATTR_MESSAGE,
    SERVICE_ATTR_SKIP_REFRESH,
    SERVICE_ATTR_TIMER_ID,
)
from .entity import GoogleHomeBaseEntity
from .models import (
    GoogleHomeAlarm,
    GoogleHomeAlarmStatus,
    GoogleHomeTimer,
    GoogleHomeTimerStatus,
)

if TYPE_CHECKING:
    from .types import (
        AlarmsAttributes,
        GoogleHomeAlarmDict,
        GoogleHomeTimerDict,
        TimersAttributes,
    )

_LOGGER: logging.Logger = logging.getLogger(__package__)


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
