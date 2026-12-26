"""Helper utilities for Google Home Cloud media player platform."""

from __future__ import annotations

import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.device_registry import CONNECTION_NETWORK_MAC, format_mac

from .const import DOMAIN, clean_mac_address

_LOGGER: logging.Logger = logging.getLogger(__package__)


def has_cast_media_player(
    hass: HomeAssistant,
    entry: ConfigEntry,
    dev: object,
) -> bool:
    """Return True if a Cast media_player already exists for this device."""
    dev_reg = dr.async_get(hass)
    ent_reg = er.async_get(hass)

    candidate_devices: list[dr.DeviceEntry] = []

    # 1. Try MAC address lookup
    mac = clean_mac_address(getattr(dev, "mac_address", None))
    if mac:
        try:
            d = dev_reg.async_get_device_by_connection(  # type: ignore[call-arg]
                (CONNECTION_NETWORK_MAC, format_mac(mac))
            )
            if d and d not in candidate_devices:
                candidate_devices.append(d)
        except Exception as err:
            _LOGGER.debug(
                "Cast MAC lookup failed for %s: %s", getattr(dev, "name", ""), err
            )

    # 2. Check local coordinator for matching cast_uuid
    entry_data = hass.data.get(DOMAIN, {}).get(entry.entry_id, {})
    local_coord = entry_data.get("coordinator")
    dev_id = getattr(dev, "device_id", None)
    dev_name = (getattr(dev, "name", "") or "").lower()

    cast_uuids: set[str] = set()
    if local_coord and local_coord.data:
        for ldev in local_coord.data:
            if (ldev.device_id and ldev.device_id == dev_id) or (
                ldev.name and ldev.name.lower() == dev_name
            ):
                if getattr(ldev, "cast_uuid", None):
                    cast_uuids.add(str(ldev.cast_uuid).replace("-", ""))
                l_mac = clean_mac_address(ldev.mac_address)
                if l_mac:
                    try:
                        d = dev_reg.async_get_device_by_connection(  # type: ignore[call-arg]
                            (CONNECTION_NETWORK_MAC, format_mac(l_mac))
                        )
                        if d and d not in candidate_devices:
                            candidate_devices.append(d)
                    except Exception as err:
                        _LOGGER.debug(
                            "Cast local MAC lookup failed for %s: %s", ldev.name, err
                        )

    for c_uuid in cast_uuids:
        try:
            d = dev_reg.async_get_device_by_identifier(("cast", c_uuid))  # type: ignore[call-arg]
            if d and d not in candidate_devices:
                candidate_devices.append(d)
        except Exception as err:
            _LOGGER.debug("Cast identifier lookup failed for %s: %s", c_uuid, err)

    # 3. Fallback: find HA device via google_home identifier by searching
    # entity registry for an existing google_home entity with this device_id
    if dev_id:
        for ent in er.async_entries_for_config_entry(ent_reg, entry.entry_id):
            if (
                ent.domain == "media_player"
                and ent.unique_id == f"google_home_cloud_media_{dev_id}"
            ):
                if ent.device_id:
                    d_entry: Any = dev_reg.async_get(ent.device_id)
                    if d_entry and d_entry not in candidate_devices:
                        candidate_devices.append(d_entry)
                break

    for ha_dev in candidate_devices:
        for ent in er.async_entries_for_device(ent_reg, ha_dev.id):
            if ent.domain == "media_player" and ent.platform == "cast":
                _LOGGER.debug(
                    "Skipping google_home media_player for %s — cast entity %s already exists",
                    getattr(dev, "name", ""),
                    ent.entity_id,
                )
                return True

    # Check all cast entities in entity registry whose unique_id matches
    return any(
        ent.domain == "media_player"
        and ent.platform == "cast"
        and ent.unique_id
        and ent.unique_id in cast_uuids
        for ent in ent_reg.entities.values()
    )
