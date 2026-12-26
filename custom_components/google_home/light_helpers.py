"""Assistant SDK command forwarding helpers for Google Home lights."""

from __future__ import annotations

import asyncio
import logging
from typing import Any

from homeassistant.core import HomeAssistant

from .const import CONF_MUTE_SDK_NIGHTLIGHT, DEFAULT_MUTE_SDK_NIGHTLIGHT

_LOGGER: logging.Logger = logging.getLogger(__package__)


async def async_send_light_assistant_command(
    hass: HomeAssistant,
    coordinator: Any,
    command: str,
    target_mp: str | None = None,
    *,
    is_nightlight: bool = False,
) -> None:
    """Forward a light command via Google Assistant SDK with optional mute."""
    if not hass.services.has_service("google_assistant_sdk", "send_text_command"):
        return

    config_entry = getattr(coordinator, "config_entry", None)
    mute_enabled = DEFAULT_MUTE_SDK_NIGHTLIGHT
    if config_entry:
        mute_enabled = config_entry.options.get(
            CONF_MUTE_SDK_NIGHTLIGHT,
            config_entry.data.get(
                CONF_MUTE_SDK_NIGHTLIGHT, DEFAULT_MUTE_SDK_NIGHTLIGHT
            ),
        )

    should_mute = bool(is_nightlight and mute_enabled and target_mp)
    prev_volume: float | None = None
    prev_muted: bool | None = None
    did_mute = False

    if should_mute and target_mp:
        mp_state = hass.states.get(target_mp)
        if mp_state and mp_state.state != "playing":
            prev_volume = mp_state.attributes.get("volume_level")
            prev_muted = mp_state.attributes.get("is_volume_muted")
            try:
                if hass.services.has_service("media_player", "volume_mute"):
                    await hass.services.async_call(
                        "media_player",
                        "volume_mute",
                        {"entity_id": target_mp, "is_volume_muted": True},
                        blocking=True,
                    )
                    did_mute = True
                elif prev_volume is not None and hass.services.has_service(
                    "media_player", "volume_set"
                ):
                    await hass.services.async_call(
                        "media_player",
                        "volume_set",
                        {"entity_id": target_mp, "volume_level": 0.0},
                        blocking=True,
                    )
                    did_mute = True
            except Exception as ex:
                _LOGGER.debug("Could not mute media player %s: %s", target_mp, ex)

    try:
        service_data: dict[str, Any] = {"command": command}
        # Omit media_player when muting nightlight or when no target exists
        if target_mp and not should_mute:
            service_data["media_player"] = target_mp

        _LOGGER.debug(
            "Sending Assistant SDK command: %s (data=%s)", command, service_data
        )
        await hass.services.async_call(
            "google_assistant_sdk",
            "send_text_command",
            service_data,
            blocking=True,
        )
    except Exception as ex:
        _LOGGER.warning("Error invoking google_assistant_sdk: %s", ex)
    finally:
        if did_mute and target_mp:
            try:
                await asyncio.sleep(1.0)
                if prev_muted is not None and hass.services.has_service(
                    "media_player", "volume_mute"
                ):
                    await hass.services.async_call(
                        "media_player",
                        "volume_mute",
                        {"entity_id": target_mp, "is_volume_muted": prev_muted},
                        blocking=True,
                    )
                elif prev_volume is not None and hass.services.has_service(
                    "media_player", "volume_set"
                ):
                    await hass.services.async_call(
                        "media_player",
                        "volume_set",
                        {"entity_id": target_mp, "volume_level": prev_volume},
                        blocking=True,
                    )
            except Exception as ex:
                _LOGGER.debug("Could not restore volume on %s: %s", target_mp, ex)
