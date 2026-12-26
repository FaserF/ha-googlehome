"""Pure feature and speed calculation helpers for Google Home Cloud fans."""

from __future__ import annotations

import logging

from homeassistant.components.fan import FanEntityFeature
from homeassistant.util.percentage import ranged_value_to_percentage

from .cloud_models import CloudHomeDevice

_LOGGER: logging.Logger = logging.getLogger(__package__)


def get_fan_supported_features(cdev: CloudHomeDevice | None) -> FanEntityFeature:
    """Compute supported FanEntityFeature flags for a cloud fan device."""
    features = FanEntityFeature.TURN_ON | FanEntityFeature.TURN_OFF
    if not cdev:
        return features

    traits = cdev.traits or []
    if (
        "action.devices.traits.FanSpeed" in traits
        or "currentFanSpeedPercent" in cdev.state
        or "fanSpeedPercent" in cdev.state
        or "speed" in cdev.state
    ):
        features |= FanEntityFeature.SET_SPEED
        features |= FanEntityFeature.PRESET_MODE

    if (
        "action.devices.traits.Oscillation" in traits
        or "action.devices.traits.FanSpeed" in traits
        or "isOscillating" in cdev.state
    ):
        features |= FanEntityFeature.OSCILLATE

    if (
        "action.devices.traits.Reverse" in traits
        or "action.devices.traits.FanSpeed" in traits
        or "fanDirection" in cdev.state
    ):
        features |= FanEntityFeature.DIRECTION

    return features


def get_fan_speed_count(cdev: CloudHomeDevice | None) -> int:
    """Return the number of speeds the fan supports (default 4, 100 if unknown)."""
    if not cdev:
        return 100
    avail = cdev.attributes.get("availableFanSpeeds")
    if isinstance(avail, dict) and "speeds" in avail and avail["speeds"]:
        return len(avail["speeds"])
    return 4


def get_fan_percentage(cdev: CloudHomeDevice | None) -> int | None:
    """Return current fan speed percentage (0-100) from device state."""
    if not cdev:
        return None
    pct = cdev.state.get("currentFanSpeedPercent", cdev.state.get("fanSpeedPercent"))
    if pct is not None:
        try:
            return int(round(float(pct)))
        except (ValueError, TypeError) as err:
            _LOGGER.debug(
                "Invalid fan speed percentage %r for %s: %s", pct, cdev.name, err
            )
    speed = cdev.state.get("currentFanSpeedSetting", cdev.state.get("speed"))
    if speed is not None:
        try:
            sp_num = float(speed)
            max_speed = 100.0
            avail = cdev.attributes.get("availableFanSpeeds")
            if isinstance(avail, dict) and "speeds" in avail and avail["speeds"]:
                max_speed = float(len(avail["speeds"]))
            return int(round(ranged_value_to_percentage((1, max_speed), sp_num)))
        except (ValueError, TypeError) as err:
            _LOGGER.debug(
                "Invalid fan speed setting %r for %s: %s", speed, cdev.name, err
            )
    return None


def get_fan_preset_mode(
    cdev: CloudHomeDevice | None, percentage: int | None
) -> str | None:
    """Return the current fan preset mode based on percentage or setting."""
    if not cdev:
        return None
    if percentage is not None:
        if percentage <= 25:
            return "Level 1"
        if percentage <= 50:
            return "Level 2"
        if percentage <= 75:
            return "Level 3"
        return "Level 4"
    return str(cdev.state.get("currentFanSpeedSetting", "Level 1"))


def get_fan_is_on(cdev: CloudHomeDevice | None) -> bool | None:
    """Return True if the fan is on based on HomeGraph state."""
    if not cdev:
        return None
    if "on" in cdev.state:
        return bool(cdev.state["on"])
    if "is_on" in cdev.state:
        return bool(cdev.state["is_on"])
    if "currentFanSpeedPercent" in cdev.state:
        return float(cdev.state["currentFanSpeedPercent"]) > 0
    return False
