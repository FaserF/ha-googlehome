"""Update platform for Google Home."""

from __future__ import annotations

import asyncio
import logging
from typing import TYPE_CHECKING, Any

from homeassistant.components.update import (
    UpdateDeviceClass,
    UpdateEntity,
    UpdateEntityFeature,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import (
    DATA_COORDINATOR,
    DOCS_FIRMWARE_RELEASE_NOTES_URL,
    DOMAIN,
)
from .coordinator import GoogleHomeDataUpdateCoordinator
from .entity import GoogleHomeBaseEntity
from .models import GoogleHomeDevice
from .self_update_base import async_setup_self_update

if TYPE_CHECKING:
    from .coordinator import GoogleHomeDataUpdateCoordinator

_LOGGER: logging.Logger = logging.getLogger(__package__)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> bool:
    """Set up the Google Home update platform."""
    entry_data = hass.data[DOMAIN].get(entry.entry_id, {})
    coordinator: GoogleHomeDataUpdateCoordinator | None = entry_data.get(
        DATA_COORDINATOR
    )

    if coordinator is None:
        return True

    entities: list[GoogleHomeBaseEntity] = []
    registered_device_ids: set[str] = set()

    def _create_entities_for_device(
        device: GoogleHomeDevice,
    ) -> list[GoogleHomeBaseEntity]:
        registered_device_ids.add(device.device_id)
        return [
            GoogleHomeUpdateEntity(
                coordinator=coordinator,
                device_id=device.device_id,
                device_name=device.name,
            ),
        ]

    for device in coordinator.data or []:
        entities.extend(_create_entities_for_device(device))

    if entities:
        async_add_entities(entities)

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
    await async_setup_self_update(hass, entry, async_add_entities)
    return True


class GoogleHomeUpdateEntity(GoogleHomeBaseEntity, UpdateEntity):
    """Update entity representing Google Home / Nest firmware status."""

    _attr_device_class = UpdateDeviceClass.FIRMWARE
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_entity_registry_enabled_default = True
    _attr_supported_features = (
        UpdateEntityFeature.INSTALL
        | UpdateEntityFeature.PROGRESS
        | UpdateEntityFeature.RELEASE_NOTES
    )

    def __init__(
        self,
        coordinator: GoogleHomeDataUpdateCoordinator,
        device_id: str,
        device_name: str,
    ) -> None:
        """Initialize the update entity."""
        super().__init__(coordinator, device_id, device_name)
        self._is_installing: bool = False

    @property
    def label(self) -> str:
        """Label to use for unique_id and translation."""
        return "firmware_update"

    @property
    def installed_version(self) -> str | None:
        """Version installed and currently in use."""
        device = self.get_device()
        return device.firmware_version if device else None

    @property
    def latest_version(self) -> str | None:
        """Latest version available for install."""
        device = self.get_device()
        if not device:
            return None

        # 1. Device reports has_update is False -> Device is confirmed up to date
        # (unless device is currently downloading/installing an OTA)
        if device.has_update is False and not self.in_progress:
            return device.firmware_version

        # 2. Device reports has_update is True -> An update is definitely waiting/available
        if device.has_update is True:
            # If the remote catalog has a strictly newer version, use that version string
            if (
                device.latest_firmware_version
                and device.firmware_version
                and device.latest_firmware_version != device.firmware_version
            ):
                return device.latest_firmware_version
            # If the remote catalog has not yet indexed this specific version or
            # installed_version has an unconventional build format, return an indicator
            # or the latest catalog version so Home Assistant marks update available
            return device.latest_firmware_version or (
                f"{device.firmware_version}+update"
                if device.firmware_version
                else "update-available"
            )

        # 3. Fallback: device did not report has_update (None), use remote catalog version
        return device.latest_firmware_version or device.firmware_version

    def version_is_newer(self, latest_version: str, installed_version: str) -> bool:
        """Prevent false downgrade prompts when remote catalog lags installed firmware."""
        from .update_base import version_is_newer as _base_version_is_newer

        device = self.get_device()
        hint = device.has_update if device else None
        return _base_version_is_newer(
            latest_version, installed_version, has_update_hint=hint
        )

    @property
    def release_url(self) -> str | None:
        """URL for release notes."""
        return DOCS_FIRMWARE_RELEASE_NOTES_URL

    async def async_release_notes(self) -> str | None:
        """Return release notes for the Google Home firmware release."""
        device = self.get_device()
        fw = (
            device.latest_firmware_version
            if device and device.latest_firmware_version
            else (device.firmware_version if device else None)
        )
        notes = device.release_notes if device and device.release_notes else ""
        content = f"### Google Home Firmware {fw}\n\n"
        if notes:
            content += f"**Changes in this version:**\n{notes}\n\n"
        content += (
            f"Details and recent changelogs are published on the official "
            f"[Google Home & Nest Support page]({DOCS_FIRMWARE_RELEASE_NOTES_URL})."
        )
        return content

    @property
    def in_progress(self) -> bool:
        """Update installation progress boolean."""
        if self._is_installing:
            return True
        device = self.get_device()
        if not device or not device.ota_status:
            return False

        status = str(device.ota_status).lower()
        return bool("download" in status or "progress" in status or "install" in status)

    @property
    def update_percentage(self) -> int | None:
        """Update installation progress percentage."""
        device = self.get_device()
        if not device or not device.ota_status:
            return None

        status = str(device.ota_status).lower()
        if "download" in status or "progress" in status or "install" in status:
            import re

            match = re.search(r"(\d+)%?", status)
            if match:
                try:
                    pct = int(match.group(1))
                    if 0 <= pct <= 100:
                        return pct
                except ValueError as err:
                    _LOGGER.debug(
                        "Could not parse OTA progress from %r: %s", status, err
                    )
        return None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return device-specific firmware state attributes."""
        device = self.get_device()
        attrs: dict[str, Any] = {}
        if device:
            if device.cast_firmware_version:
                attrs["cast_firmware_version"] = device.cast_firmware_version
            if device.system_firmware_version:
                attrs["system_firmware_version"] = device.system_firmware_version
            if device.hardware:
                attrs["hardware"] = device.hardware
            if device.has_update is not None:
                attrs["has_update"] = device.has_update
            if device.ota_status:
                attrs["ota_status"] = device.ota_status
            if device.cast_uuid:
                attrs["cast_uuid"] = device.cast_uuid
            if device.ip_address:
                attrs["ip_address"] = device.ip_address
        return attrs

    async def async_install(
        self, version: str | None = None, backup: bool = False, **kwargs: Any
    ) -> None:
        """Trigger update installation on the Google Home device via reboot."""
        device = self.get_device()
        if device is None:
            raise HomeAssistantError(
                f"Device {self.device_name} not found to initiate firmware update."
            )

        _LOGGER.info(
            "Rebooting %s (%s) to initiate Google Home firmware update",
            self.device_name,
            device.ip_address,
        )
        self._is_installing = True
        self.async_write_ha_state()

        try:
            res = await self.client.reboot_device(device=device)
            _LOGGER.debug("Reboot response from %s: %s", self.device_name, res)
        except Exception:
            self._is_installing = False
            self.async_write_ha_state()
            raise

        # Schedule delayed check after reboot succeeded to reset installing state and re-poll device
        async def _post_reboot_check() -> None:
            await asyncio.sleep(20)
            self._is_installing = False
            await self.coordinator.async_request_refresh()

        self.hass.async_create_background_task(
            _post_reboot_check(), f"{self.entity_id}_post_reboot_check"
        )
