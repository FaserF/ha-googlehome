"""Shared pytest fixtures for ha-googlehome tests."""

from __future__ import annotations

from unittest.mock import AsyncMock

import pytest


@pytest.fixture(autouse=True)
def stub_panel_custom_dependency(hass, monkeypatch: pytest.MonkeyPatch) -> None:  # type: ignore[no-untyped-def]
    """Mark frontend and panel_custom as loaded and stub async_reload in unit tests."""
    hass.config.components.add("frontend")
    hass.config.components.add("panel_custom")
    monkeypatch.setattr(
        hass.config_entries, "async_reload", AsyncMock(return_value=True)
    )
