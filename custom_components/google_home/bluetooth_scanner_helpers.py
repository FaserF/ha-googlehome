"""Pure helper functions for Bluetooth scanner coverage warnings and RSSI windows."""

from __future__ import annotations

import logging
from statistics import median

from . import bluetooth_storage
from .bluetooth_models import (
    SpeakerScan,
    TrackedDevice,
    TrackerState,
    TrackerUpdate,
    normalize_mac,
)
from .const import (
    BLUETOOTH_CONFIRMATION_LEASE,
    BLUETOOTH_MIN_RSSI,
    BLUETOOTH_RSSI_MIN_SCANS,
    BLUETOOTH_RSSI_WINDOW,
)
from .types import BluetoothJsonDict

_LOGGER: logging.Logger = logging.getLogger(__package__)


def record_scan_sightings(
    tracked: list[TrackedDevice],
    device_id: str,
    results: list[BluetoothJsonDict],
    start: float,
    read: float,
) -> None:
    """Update tracked device sightings from a single speaker's scan results."""
    for result in results:
        if result["rssi"] < BLUETOOTH_MIN_RSSI:
            continue
        address = normalize_mac(result["mac_address"])
        if address is None:
            continue
        for device in tracked:
            if not device.matches(address):
                continue
            device.pending_departure = None
            if device.last_sighted is None or device.last_sighted < start:
                device.last_sighted = start
                device.last_sighted_utc = (
                    bluetooth_storage.utc_timestamp() + start - read
                )
            device.live_sighting = True
            device.heard[device_id] = max(
                result["rssi"], device.heard.get(device_id, result["rssi"])
            )


def warn_about_blocking_speakers(answered: list[SpeakerScan], now: float) -> None:
    """Warn once about each speaker that keeps trackers from showing away."""
    for speaker in answered:
        if speaker.covers(now):
            speaker.uncovered_since = None
            speaker.warned = False
        elif speaker.uncovered_since is None:
            speaker.uncovered_since = now
        elif (
            not speaker.warned
            and now - speaker.uncovered_since >= BLUETOOTH_CONFIRMATION_LEASE
        ):
            speaker.warned = True
            _LOGGER.warning(
                "%s has not provided continuous Bluetooth coverage for %d minutes, "
                "so Bluetooth trackers cannot show away. If it is out of service, add it to "
                "'Speakers not used for Bluetooth tracking' in the integration's "
                "options",
                speaker.name,
                BLUETOOTH_CONFIRMATION_LEASE // 60,
            )


def build_tracker_update(
    device: TrackedDevice,
    state: TrackerState,
    now: float,
    active_speakers: dict[str, SpeakerScan],
) -> TrackerUpdate:
    """Add readings to the device's RSSI window and return its TrackerUpdate."""
    if state != device.shown_state:
        device.shown_state, device.window_start = state, now
        device.readings, device.speakers = {}, {}
    for device_id, rssi in device.heard.items():
        device.readings.setdefault(device_id, []).append(rssi)
    if now - device.window_start >= BLUETOOTH_RSSI_WINDOW:
        speakers: dict[str, int] = {}
        for device_id, readings in device.readings.items():
            if (
                len(readings) >= BLUETOOTH_RSSI_MIN_SCANS
                and (speaker := active_speakers.get(device_id)) is not None
            ):
                rssi = round(median(readings))
                speakers[speaker.name] = max(rssi, speakers.get(speaker.name, rssi))
        device.speakers = dict(
            sorted(speakers.items(), key=lambda item: (-item[1], item[0]))
        )
        device.window_start, device.readings = now, {}
    return TrackerUpdate(state, device.speakers)
