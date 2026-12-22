"""Shared pytest fixtures for ha-googlehome tests."""

from __future__ import annotations

import pytest


@pytest.fixture(autouse=True)
def stub_panel_custom_dependency(hass) -> None:  # type: ignore[no-untyped-def]
    """Mark frontend and panel_custom as loaded in headless unit tests."""
    hass.config.components.add("frontend")
    hass.config.components.add("panel_custom")
