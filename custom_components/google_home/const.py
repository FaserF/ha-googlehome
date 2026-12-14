"""Constants for Google Home integration."""

from __future__ import annotations

import re
from datetime import timedelta
from typing import Final

NAME: Final = "Google Home"
DOMAIN: Final = "google_home"
DOMAIN_DATA: Final = f"{DOMAIN}_data"
MANUFACTURER: Final = "Google"

ATTRIBUTION: Final = "Data provided by Google Home local API"
CONF_UPDATE_INTERVAL: Final = "update_interval"
DEFAULT_UPDATE_INTERVAL: Final = 120
UPDATE_INTERVAL: Final = 15  # sec
MIN_UPDATE_INTERVAL: Final = 1  # sec
ISSUE_POLLING_DISABLED: Final = "polling_disabled"
POLLING_DOCS_URL: Final = (
    "https://ha-google-home.pages.dev/configuration/#turn-off-polling"
)
ISSUE_INVALID_INTERVAL: Final = "invalid_update_interval"
INTERVAL_DOCS_URL: Final = (
    "https://ha-google-home.pages.dev/configuration/#change-the-update-interval"
)
INTEGRATION_PAGE_URL: Final = f"/config/integrations/integration/{DOMAIN}"
CONF_KNOWN_HOSTS: Final = "known_hosts"

CONF_LOCAL_UPDATE_INTERVAL: Final = "local_update_interval"
DEFAULT_LOCAL_UPDATE_INTERVAL: Final = 120  # Default 2 minutes
MIN_LOCAL_UPDATE_INTERVAL: Final = 5  # Allow fast local polling down to 5s for timers
CONF_CLOUD_UPDATE_INTERVAL: Final = "cloud_update_interval"
DEFAULT_CLOUD_UPDATE_INTERVAL: Final = 300  # Default 5 minutes, min 60s

DEFAULT_TIMEOUT: Final = 10


CONF_ANDROID_ID: Final = "android_id"
CONF_MASTER_TOKEN: Final = "master_token"
CONF_USERNAME: Final = "username"
CONF_PASSWORD: Final = "password"
CONF_AUTH_METHOD: Final = "auth_method"

AUTH_METHOD_TOKEN: Final = "token"
AUTH_METHOD_APP_PASSWORD: Final = "app_password"
AUTH_METHOD_ADDON: Final = "addon"
AUTH_METHOD_PASSWORD: Final = "password"
AUTH_METHOD_CREDENTIALS: Final = "credentials"

CONF_ADDON_HOST: Final = "addon_host"
CONF_ADDON_PORT: Final = "addon_port"
CONF_ADDON_SLUG: Final = "addon_slug"
CONF_ADDON_ACTION: Final = "addon_action"
DEFAULT_ADDON_HOST: Final = "605cee21_googlehome"
DEFAULT_ADDON_PORT: Final = 8195
ADDON_STORE_URL: Final = "https://github.com/FaserF/hassio-addons"

ADDON_CONTAINER_HOSTS: Final = [
    "605cee21-googlehome",
    "605cee21_googlehome",
    "edfe50eb-googlehome",
    "edfe50eb_googlehome",
    "local-googlehome",
    "local_googlehome",
    "googlehome",
    "127.0.0.1",
]

CONF_OPERATION_MODE: Final = "operation_mode"
MODE_HYBRID: Final = "hybrid"
MODE_LOCAL: Final = "local"
MODE_CLOUD: Final = "cloud"

CONF_IGNORE_HA_SYNCED_DEVICES: Final = "ignore_ha_synced_devices"
DEFAULT_IGNORE_HA_SYNCED_DEVICES: Final = True
CONF_SELECTED_HOMES: Final = "selected_homes"
CONF_EXCLUDED_SERVICES: Final = "excluded_services"

CONF_THIRD_PARTY_ENTITY_MODE: Final = "third_party_entity_mode"
THIRD_PARTY_MODE_READONLY: Final = "readonly_sensors"
THIRD_PARTY_MODE_DIRECT_CLOUD: Final = "control_entities"
THIRD_PARTY_MODE_ASSISTANT_SDK: Final = "assistant_sdk_control"
DEFAULT_THIRD_PARTY_ENTITY_MODE: Final = THIRD_PARTY_MODE_READONLY

CONF_MUTE_SDK_NIGHTLIGHT: Final = "mute_sdk_nightlight"
DEFAULT_MUTE_SDK_NIGHTLIGHT: Final = True


def get_structure_url(structure_id: str | None, path: str = "devices") -> str:
    """Return dynamic Google Home web URL for a specific home structure."""
    if not structure_id or structure_id == "default_home":
        return "https://home.google.com/"
    # If structure_id is a 64-char hex string, format as 1-<hex>
    clean_id = str(structure_id).strip()
    if clean_id.startswith("1-"):
        fmt_id = clean_id
    elif len(clean_id) == 64 and all(c in "0123456789abcdefABCDEF" for c in clean_id):
        fmt_id = f"1-{clean_id}"
    elif "-" in clean_id:
        fmt_id = f"1-{clean_id}"
    else:
        fmt_id = f"1-{clean_id}"

    if path:
        return f"https://home.google.com/home/{fmt_id}/{path.lstrip('/')}"
    return f"https://home.google.com/home/{fmt_id}"


def clean_mac_address(mac: str | None) -> str | None:
    """Reject missing, malformed, zero and broadcast MAC addresses."""
    if not isinstance(mac, str) or not mac:
        return None
    mac_str = mac.strip()
    if not re.fullmatch(
        r"(?:[0-9a-fA-F]{12}|(?:[0-9a-fA-F]{2}:){5}[0-9a-fA-F]{2}|"
        r"(?:[0-9a-fA-F]{2}-){5}[0-9a-fA-F]{2}|(?:[0-9a-fA-F]{4}\.){2}[0-9a-fA-F]{4})",
        mac_str,
    ):
        return None
    digits = mac_str.replace(":", "").replace("-", "").replace(".", "").lower()
    if (
        len(digits) != 12
        or any(char not in "0123456789abcdef" for char in digits)
        or digits in ("000000000000", "ffffffffffff")
    ):
        return None
    return mac_str


DATA_CLIENT: Final = "client"
DATA_COORDINATOR: Final = "coordinator"
DATA_CLOUD_CLIENT: Final = "cloud_client"
DATA_CLOUD_COORDINATOR: Final = "cloud_coordinator"

ALARM_AND_TIMER_ID_LENGTH: Final = 42
MAX_PASSWORD_LENGTH: Final = 100

GOOGLE_HOME_ALARM_DEFAULT_VALUE: Final = 0.0

ICON_TOKEN: Final = "mdi:form-textbox-password"
ICON_ALARMS: Final = "mdi:alarm-multiple"
ICON_TIMERS: Final = "mdi:timer-sand"
ICON_DO_NOT_DISTURB: Final = "mdi:minus-circle"
ICON_ALARM_VOLUME_LOW: Final = "mdi:volume-low"
ICON_ALARM_VOLUME_MID: Final = "mdi:volume-medium"
ICON_ALARM_VOLUME_HIGH: Final = "mdi:volume-high"
ICON_ALARM_VOLUME_OFF: Final = "mdi:volume-off"
ICON_NIGHT_MODE: Final = "mdi:weather-night"
ICON_WIFI: Final = "mdi:wifi"
ICON_BLUETOOTH: Final = "mdi:bluetooth"
ICON_REBOOT: Final = "mdi:restart"
ICON_REFRESH: Final = "mdi:refresh"

EVENT_TIMER_FINISHED: Final = "google_home_timer_finished"
EVENT_ALARM_TRIGGERED: Final = "google_home_alarm_triggered"

PLATFORMS: Final = [
    "sensor",
    "binary_sensor",
    "switch",
    "number",
    "button",
    "update",
    "event",
    "light",
    "fan",
    "device_tracker",
    "media_player",
    "camera",
    "vacuum",
    "climate",
    "lock",
    "cover",
    "alarm_control_panel",
    "scene",
]

DOCS_FIRMWARE_RELEASE_NOTES_URL: Final = (
    "https://support.google.com/googlehome/answer/7365257?hl=en"
)
FIRMWARE_VERSIONS_URL: Final = (
    "https://raw.githubusercontent.com/FaserF/ha-googlehome/main/firmware_versions.json"
)
FIRMWARE_CHECK_INTERVAL: Final = timedelta(hours=24)

# Cast & Nest hardware codename to official Google model mappings
HARDWARE_MODEL_MAP: Final[dict[str, str]] = {
    "j2": "Google Nest Audio",
    "h2c": "Google Nest Mini",
    "h0a": "Google Home Mini",
    "h1a": "Google Home",
    "c1a": "Google Home Max",
}

SERVICE_REBOOT: Final = "reboot_device"
SERVICE_DELETE_ALARM: Final = "delete_alarm"
SERVICE_DELETE_TIMER: Final = "delete_timer"
SERVICE_DELETE_ALL_ALARMS: Final = "delete_all_alarms"
SERVICE_DELETE_ALL_TIMERS: Final = "delete_all_timers"
SERVICE_REFRESH: Final = "refresh_devices"
SERVICE_SET_ALARM_VOLUME: Final = "set_alarm_volume"
SERVICE_BROADCAST: Final = "broadcast"

SERVICE_ATTR_ALARM_ID: Final = "alarm_id"
SERVICE_ATTR_TIMER_ID: Final = "timer_id"
SERVICE_ATTR_SKIP_REFRESH: Final = "skip_refresh"
SERVICE_ATTR_VOLUME: Final = "volume"
SERVICE_ATTR_MESSAGE: Final = "message"


PORT: Final = 8443
API_ENDPOINT_ALARMS: Final = "setup/assistant/alarms"
API_ENDPOINT_ALARM_VOLUME: Final = "setup/assistant/alarms/volume"
API_ENDPOINT_CURRENT_VOLUME: Final = "setup/current_volume"
API_ENDPOINT_SET_VOLUME: Final = "setup/set_volume"
API_ENDPOINT_ALARM_DELETE: Final = "setup/assistant/alarms/delete"
API_ENDPOINT_DO_NOT_DISTURB: Final = "setup/assistant/notifications"
API_ENDPOINT_NIGHT_MODE: Final = "setup/assistant/alarms/volume"
API_ENDPOINT_NIGHT_MODE_SETTINGS: Final = "setup/night_mode_params"
API_ENDPOINT_DEVICE_INFO: Final = "setup/eureka_info?params=version,name,build_info,device_info,net,wifi,wlan,bluetooth,setup,settings,opt_in,audio,ota"
API_ENDPOINT_BLUETOOTH_STATUS: Final = "setup/bluetooth/status"
API_ENDPOINT_BLUETOOTH_SCAN: Final = "setup/bluetooth/scan"
API_ENDPOINT_BLUETOOTH_RESULTS: Final = "setup/bluetooth/scan_results"
API_ENDPOINT_REBOOT: Final = "setup/reboot"

# Bluetooth presence tracking constants
CONF_BLUETOOTH_TRACKING: Final = "bluetooth_tracking"
CONF_BLUETOOTH_EXCLUDED: Final = "bluetooth_excluded_speakers"
SUBENTRY_BLUETOOTH_DEVICE: Final = "bluetooth_device"
CONF_IRK: Final = "irk"
CONF_ADDITIONAL_DEPARTURE_DELAY: Final = "additional_departure_delay"
DEPARTURE_DELAY_VALUES: Final = (0, 30, 60, 90, 120)
CONF_IRK_OR_MAC: Final = "irk_or_mac"

BLUETOOTH_SCAN_INTERVAL: Final = 30
BLUETOOTH_MAX_RESULT_AGE: Final = 45
BLUETOOTH_MAX_SCAN_GAP: Final = 15
BLUETOOTH_TIMEOUT: Final = 4
BLUETOOTH_PRESENCE_WINDOW: Final = 90
BLUETOOTH_MIN_RSSI: Final = -80  # dBm
BLUETOOTH_CONFIRMATION_LEASE: Final = 300
BLUETOOTH_MATCHED_SOURCE_TIMEOUT: Final = 300
BLUETOOTH_UNMATCHED_SOURCE_TIMEOUT: Final = 90
BLUETOOTH_RSSI_WINDOW: Final = 300
BLUETOOTH_RSSI_MIN_SCANS: Final = 2

HEADER_CAST_LOCAL_AUTH: Final = "cast-local-authorization-token"
HEADER_CONTENT_TYPE: Final = "content-type"

JSON_ALARM: Final = "alarm"
JSON_TIMER: Final = "timer"
JSON_ALARM_VOLUME: Final = "volume"
JSON_NOTIFICATIONS_ENABLED: Final = "notifications_enabled"
JSON_NIGHT_MODE_ENABLED: Final = "enabled"

DATETIME_STR_FORMAT: Final = "%Y-%m-%d %H:%M:%S"
DEFAULT_TIMESTAMP_NONE: Final = "2000-01-01T00:00:00+00:00"

# Native Google Auth Hub & FindMy absorption constants
CONF_SHOW_PANEL: Final = "show_panel"
CONF_BROWSERLESS_URL: Final = "browserless_url"
CONF_FINDMY_ADM_TOKEN: Final = "findmy_adm_token"
CONF_FINDMY_SHARED_KEY: Final = "findmy_shared_key"
CONF_FINDMY_OWNER_KEY: Final = "findmy_owner_key"

AUTH_HUB_PANEL_URL_PATH: Final = "googlehome"
AUTH_HUB_PANEL_TITLE: Final = "Google Auth Hub"
AUTH_HUB_PANEL_ICON: Final = "mdi:google"
AUTH_HUB_STATIC_PATH: Final = "/googlehome_frontend"
ISSUE_LEGACY_ADDON_RUNNING: Final = "legacy_addon_running"
LEGACY_GOOGLEHOME_ADDON_SLUGS: Final[tuple[str, ...]] = (
    "edfe50eb_googlehome",
    "605cee21_googlehome",
    "local_googlehome",
)
