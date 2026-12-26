"""Entry interval and repair issue helpers for Google Home."""

from __future__ import annotations

import inspect
from typing import Any, cast

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import issue_registry as ir

from .const import (
    CONF_LOCAL_UPDATE_INTERVAL,
    CONF_UPDATE_INTERVAL,
    DOMAIN,
    ISSUE_INVALID_INTERVAL,
    ISSUE_POLLING_DISABLED,
    MIN_UPDATE_INTERVAL,
    UPDATE_INTERVAL,
)


def saved_interval(entry: ConfigEntry) -> int:
    """Return the update interval in the options, in seconds."""
    return cast(
        int,
        entry.options.get(
            CONF_LOCAL_UPDATE_INTERVAL,
            entry.options.get(CONF_UPDATE_INTERVAL, UPDATE_INTERVAL),
        ),
    )


def _async_create_issue(
    hass: HomeAssistant,
    domain: str,
    issue_id: str,
    *,
    config_entry_id: str | None = None,
    **kwargs: Any,
) -> None:
    """Create a repair issue compatible with HA versions before and after 2026.12."""
    if (
        config_entry_id is not None
        and "config_entry_id" in inspect.signature(ir.async_create_issue).parameters
    ):
        kwargs["config_entry_id"] = config_entry_id
    ir.async_create_issue(hass, domain, issue_id, **kwargs)


@callback
def async_show_polling_disabled(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Show a repair while polling is turned off, which can turn it back on."""
    if not entry.pref_disable_polling:
        ir.async_delete_issue(hass, DOMAIN, ISSUE_POLLING_DISABLED)
        return
    _async_create_issue(
        hass,
        DOMAIN,
        ISSUE_POLLING_DISABLED,
        config_entry_id=entry.entry_id,
        data={"entry_id": entry.entry_id},
        is_fixable=True,
        severity=ir.IssueSeverity.WARNING,
        translation_key=ISSUE_POLLING_DISABLED,
    )


@callback
def async_show_invalid_interval(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Show a repair while the saved update interval is below 1 second and polling is on."""
    if saved_interval(entry) >= MIN_UPDATE_INTERVAL or entry.pref_disable_polling:
        ir.async_delete_issue(hass, DOMAIN, ISSUE_INVALID_INTERVAL)
        return
    _async_create_issue(
        hass,
        DOMAIN,
        ISSUE_INVALID_INTERVAL,
        config_entry_id=entry.entry_id,
        data={"entry_id": entry.entry_id},
        is_fixable=True,
        severity=ir.IssueSeverity.WARNING,
        translation_key=ISSUE_INVALID_INTERVAL,
        translation_placeholders={"min_interval": str(MIN_UPDATE_INTERVAL)},
    )
