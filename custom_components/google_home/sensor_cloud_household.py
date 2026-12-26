"""Household-level cloud sensor entities (Home Briefs & Familiar Faces)."""

from __future__ import annotations

import logging
import re
from typing import Any

from homeassistant.components.sensor import SensorEntity
from homeassistant.const import EntityCategory
from homeassistant.helpers.entity import DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .cloud_coordinator import GoogleHomeCloudDataUpdateCoordinator
from .const import DOMAIN, MANUFACTURER, get_structure_url

_LOGGER: logging.Logger = logging.getLogger(__package__)


class GoogleHomeBriefsSensor(
    CoordinatorEntity[GoogleHomeCloudDataUpdateCoordinator], SensorEntity
):
    """Google Home Gemini / Home Agent daily activity brief summary sensor."""

    _attr_icon = "mdi:text-box-search-outline"
    _attr_entity_registry_enabled_default = False
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(
        self,
        coordinator: GoogleHomeCloudDataUpdateCoordinator,
        entry_id: str,
        structure_id: str,
        structure_name: str,
    ) -> None:
        """Initialize."""
        super().__init__(coordinator)
        self.entry_id = entry_id
        self.structure_id = structure_id
        self.structure_name = structure_name
        self._attr_unique_id = f"google_home_briefs_{structure_id}"

    @property
    def name(self) -> str:
        """Return name."""
        return f"{self.structure_name} Home Briefs"

    def _extract_briefs_data(self) -> dict[str, Any]:
        """Extract HomeBriefsTrait and Gemini info from raw HomeGraph payload."""
        result: dict[str, Any] = {"status": "available", "briefs": []}
        try:
            auth_client = getattr(self.coordinator.client, "_auth_client", None)
            if auth_client and getattr(auth_client, "homegraph", None):
                raw = auth_client.homegraph.SerializeToString()
                matches = re.findall(
                    rb"HomeBriefsTrait[^\xaa]*\x1a[\x01-\x40]([^\x00-\x1f]+)", raw
                )
                brief_texts = [
                    m.decode("utf-8", errors="ignore")
                    for m in matches
                    if len(m) > 3 and b"trait" not in m.lower()
                ]
                if brief_texts:
                    result["briefs"] = brief_texts
        except Exception as err:
            _LOGGER.debug(
                "Could not extract HomeBriefsTrait for %s: %s",
                self.structure_id,
                err,
            )
        return result

    @property
    def native_value(self) -> str:
        """Return brief status."""
        data = self._extract_briefs_data()
        briefs = data.get("briefs", [])
        return str(briefs[0]) if briefs else "No recent summaries"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return full briefs metadata."""
        data = self._extract_briefs_data()
        return {
            "structure_id": self.structure_id,
            "structure_name": self.structure_name,
            "all_briefs": data.get("briefs", []),
            "total_briefs": len(data.get("briefs", [])),
        }

    @property
    def device_info(self) -> DeviceInfo:
        """Return household device info."""
        return DeviceInfo(
            identifiers={(DOMAIN, f"{self.entry_id}_structure_{self.structure_id}")},
            name=f"Google Home ({self.structure_name})",
            manufacturer=MANUFACTURER,
            model="Google Home Household & Structure",
            configuration_url=get_structure_url(self.structure_id, "devices"),
        )


class GoogleHomeFaceLibrarySensor(
    CoordinatorEntity[GoogleHomeCloudDataUpdateCoordinator], SensorEntity
):
    """Google Nest Aware Familiar Faces Library sensor."""

    _attr_icon = "mdi:account-box-multiple-outline"
    _attr_entity_registry_enabled_default = False
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(
        self,
        coordinator: GoogleHomeCloudDataUpdateCoordinator,
        entry_id: str,
        structure_id: str,
        structure_name: str,
    ) -> None:
        """Initialize."""
        super().__init__(coordinator)
        self.entry_id = entry_id
        self.structure_id = structure_id
        self.structure_name = structure_name
        self._attr_unique_id = f"google_home_face_library_{structure_id}"

    @property
    def name(self) -> str:
        """Return name."""
        return f"{self.structure_name} Familiar Faces"

    def _extract_face_library(self) -> list[str]:
        """Extract FaceLibraryTrait names from raw HomeGraph payload."""
        faces = []
        try:
            auth_client = getattr(self.coordinator.client, "_auth_client", None)
            if auth_client and getattr(auth_client, "homegraph", None):
                raw = auth_client.homegraph.SerializeToString()
                matches = re.findall(
                    rb"FaceLibraryTrait[^\xaa]*\x1a[\x01-\x30]([^\x00-\x1f]+)", raw
                )
                faces = [
                    m.decode("utf-8", errors="ignore")
                    for m in matches
                    if len(m) > 1 and b"trait" not in m.lower()
                ]
        except Exception as err:
            _LOGGER.debug(
                "Could not extract FaceLibraryTrait for %s: %s",
                self.structure_id,
                err,
            )
        return faces

    @property
    def native_value(self) -> int:
        """Return number of recognized familiar faces."""
        return len(self._extract_face_library())

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return recognized familiar face names."""
        faces = self._extract_face_library()
        return {
            "structure_id": self.structure_id,
            "structure_name": self.structure_name,
            "familiar_faces": faces,
            "count": len(faces),
        }

    @property
    def device_info(self) -> DeviceInfo:
        """Return household device info."""
        return DeviceInfo(
            identifiers={(DOMAIN, f"{self.entry_id}_structure_{self.structure_id}")},
            name=f"Google Home ({self.structure_name})",
            manufacturer=MANUFACTURER,
            model="Google Home Household & Structure",
            configuration_url=get_structure_url(self.structure_id, "devices"),
        )
