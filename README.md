<!-- readme:header-start -->
# ha-googlehome

<!-- ha-marketplace:exclude-start -->
[![CI](https://github.com/FaserF/ha-googlehome/actions/workflows/ci.yml/badge.svg)](https://github.com/FaserF/ha-googlehome/actions/workflows/ci.yml)
[![Downloads (Current release)](https://img.shields.io/github/downloads/FaserF/ha-googlehome/latest/google_home.zip?label=Downloads%20(Current%20release)&style=flat-square)](https://github.com/FaserF/ha-googlehome/releases)
[![GitHub Release](https://img.shields.io/github/v/release/FaserF/ha-googlehome?style=flat-square)](https://github.com/FaserF/ha-googlehome/releases)
[![License](https://img.shields.io/github/license/FaserF/ha-googlehome.svg?style=flat-square)](LICENSE)
[![Home Assistant Marketplace (fka HACS)](https://img.shields.io/badge/HA-Marketplace-blue.svg?style=flat-square)](https://my.home-assistant.io/redirect/marketplace_repository/?repository=FaserF/ha-googlehome&category=integration)
[![Add to Home Assistant](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=google_home)
[![Documentation](https://img.shields.io/badge/docs-Material--MkDocs-blue.svg?style=flat-square)](https://faserf.github.io/ha-googlehome/)
<!-- ha-marketplace:exclude-end -->

## 🧭 Quick Links

| | | | |
| :--- | :--- | :--- | :--- |
| [📖 Docs](https://faserf.github.io/ha-googlehome/) | [✨ Features](#-features) | [📦 Installation](#-installation) | [🐛 Issues](https://github.com/FaserF/ha-googlehome/issues) |
| [🛡️ Security](SECURITY.md) | [🤝 Contributing](#-contributing) | [❤️ Support](#-support-this-project) | [📄 License](#-license) |
<!-- readme:header-end -->

<!-- readme:custom-start -->
<!-- ha-marketplace:exclude-start -->

<!-- ha-marketplace:exclude-end -->

<p align="center">
  <img src="custom_components/google_home/brand/logo.png" alt="Google Home Logo" height="100">
</p>

A modern, fast, and feature-complete Home Assistant integration offering **Hybrid Local & Google Cloud HomeGraph control** for all Google Home & Nest speakers, smart home devices, household routines, and multi-home structures.

---

## 🧭 Quick Links

| | | | |
| :--- | :--- | :--- | :--- |
| [✨ Features](#-features) | [🔄 Operation Modes Comparison](#-operation-modes-comparison) | [📦 Installation](#-installation) | [🔄 Migration from leikoilja](#-migration-from-leikoilja-ha-google-home) |
| [⚙️ Configuration](#️-configuration) | [🛠️ Options Flow](#️-options-flow) | [⚡ Events](#-automation-events) | [🧱 Services](#-services) |

---

<details>
<summary><h2>🔄 Operation Modes Comparison</h2></summary>

Choose the best mode during setup or change it anytime in the Options Flow:

| Feature / Device Type | 🏠 **Local Only** (`local`) | ☁️ **Cloud Only** (`cloud`) | ⚡ **Hybrid (Recommended)** (`hybrid`) |
|---|:---:|:---:|:---:|
| **Internet Dependency** | ❌ None (local network) | 🌐 Internet required | 🌐 Internet for cloud sync, local fallback |
| **Speaker Alarms & Timers** | ✅ Yes (zero latency) | ❌ No | ✅ Yes (zero latency via local API) |
| **Next Alarm / Timer Timestamps** | ✅ Yes | ❌ No | ✅ Yes |
| **Speaker Volume & Alarm Volume** | ✅ Yes (Local & Restored) | ❌ No | ✅ Yes (Local & Restored) |
| **Do Not Disturb & Night Mode** | ✅ Yes | ❌ No | ✅ Yes |
| **Firmware Update Entity (`update`)** | ✅ Yes (Local Version & Status) | ❌ No | ✅ Yes (Local Version & Status) |
| **Smart Clock Nightlight (`light` & Brightness)** | ❌ No | 🗣️ Via [Assistant SDK](https://www.home-assistant.io/integrations/google_assistant_sdk/) | 🗣️ Via [Assistant SDK](https://www.home-assistant.io/integrations/google_assistant_sdk/) |
| **Reboot Speaker & Diagnostics** | ✅ Yes (IP, Wi-Fi RSSI, Bluetooth) | ❌ No | ✅ Yes |
| **Cloud Device Live Telemetry & Status Sensors** | ❌ No | ✅ Yes (State, Brightness, Fan Speed %, Covers, etc.) | ✅ Yes |
| **Cloud Device Control (Lights, Switches, Fans, etc.)** | ❌ No | 🗣️ Via [Assistant SDK](https://www.home-assistant.io/integrations/google_assistant_sdk/) | 🗣️ Via [Assistant SDK](https://www.home-assistant.io/integrations/google_assistant_sdk/) |
| **Google Routines & Scenes (`scene`)** | ❌ No | ✅ Yes (Trigger any routine/scene) | ✅ Yes |
| **Household Presence & Attendance Tracker** | ⚠️ Partly (Bluetooth Tracking only) | ✅ Yes | ✅ Yes |
| **Multi-Home Structure Filtering** | ⚠️ Partly | ✅ Yes | ✅ Yes |

</details>

---

<details>
<summary><h2>✨ Features</h2></summary>

- **👥 Multi-Account Support**:
  - Add **multiple distinct Google Accounts** simultaneously to your Home Assistant instance.
  - Automatic deduplication prevents accidental duplicate setups of the same account.

- **🏡 Dynamic Multi-Home (Structure) Discovery & Filtering**:
  - Automatically discovers all homes (structures) linked to your Google Account (e.g. *Main Home*, *Parents' House*, *Holiday Home*).
  - Dynamically displays human-readable home names while internally binding to stable UUIDs (renaming a home in the Google Home app will never break your Home Assistant setup).
  - Multi-select filter allows you to synchronize only specific homes into Home Assistant.

- **🌐 Full Google Home Ecosystem Support (Local & Cloud HomeGraph)**:
  - **Google Home & Nest Speakers**: Live Media & Speech Volume Slider (0-100% with live local sync), Alarm Volume Slider, Timers, Alarms, Next Alarm/Timer timestamps, Do Not Disturb, Night Mode, Reboot, Wi-Fi RSSI, Bluetooth MAC diagnostics, call pickup status, and **Firmware Update (`update`)**:
    - Speaker volume uses live Google Cast entity telemetry when available, then local device readings, with restored values used only as a historical fallback. If HTTP does not report media volume, the integration reads receiver status directly over local Cast TCP port 8009. This needs no enabled Google Cast integration or media player entity and refreshes at the configured local speaker polling interval. The direct reader sends no playback or volume commands. Cloud volume and alarm volume are never used as speaker-volume fallbacks. The slider exposes `volume_source` (`cast_direct` for the direct reader), `cast_volume`, `local_volume`, `restored_volume`, and `direct_cast_status` for diagnostics. An enabled HA Cast entity provides immediate volume updates through its state events.
    - Missing local IP addresses are retried through mDNS during polling and before local commands such as Do Not Disturb. Recovery matches Google discovery IDs or Cast UUIDs and needs no enabled HA Cast entity. Home Assistant must be able to receive the speaker's mDNS announcements.
    - Displays installed Cast / System firmware version, active OTA download progress/state, and direct links to the official [Google Home Release Notes](https://support.google.com/googlehome/answer/7365257?hl=en).
    - Nest displays use their **System firmware version** for update checks; speakers use their **Cast firmware version**. Both values, when available, are exposed as update entity attributes. If a display only reports its Cast component, it is not compared against the system firmware catalog, preventing false update alerts.
    - **Automated Firmware Tracking**: A nightly GitHub Action scrapes Google's official release page into `firmware_versions.json` in this repository. The integration queries this remote catalog every 24 hours to accurately determine available firmware updates and release notes per model.
    - **Update Installation Limitation**: Google Home and Nest devices do not provide an open public API to force an OTA flash. Clicking **"Install"** initiates a device reboot, which triggers Google's automated OTA check and download process upon boot. If Google has not yet rolled out the staged update to your device's specific unit or serial number, the update will simply reappear on the next coordinator poll. This is expected Google Home behavior rather than an integration bug.
  - **Smart Clocks & Nightlights**: Specialized Lenovo Smart Clock and smart clock nightlight support (`light.wohnzimmer_uhr` with On/Off & Brightness), display brightness diagnostics, and alarm synchronization.
  - **Lights & Dimmers**: On/Off, Brightness, Color temperature, and RGB color control (`light`).
  - **Fans & Air Purifiers**: Power, oscillation, and percentage speed controls (`fan`).
  - **Media Players & Smart TVs**: Real-time state tracking, volume control, mute, play/pause, input selection, app listing, and transport control (`media_player`).
  - **Switches & Smart Plugs**: Control power and inspect real-time state (`switch`).
  - **Robot Vacuum Cleaners**: Start, stop, dock, zone cleaning metadata, and status tracking for connected vacuums (`vacuum`).
  - **Thermostats & Climate**: Nest Thermostats and AC units with temperature setpoints, humidity, and HVAC modes (`climate`).
  - **Smart Locks**: Lock/unlock Google Home and Nest x Yale locks (`lock`).
  - **Covers, Blinds & Garage Doors**: Open, close, and set position (0-100%) (`cover`).
  - **Cameras & Video Doorbells**: Live streams for Nest Cam, Nest Doorbell, and partner cameras (`camera`).
  - **Automations, Routines & Partner Scenes (`scene`)**:
    - Trigger and activate Google Home household routines (such as *Home* / *Away*) and cloud scenes imported from partner bridges (Philips Hue, Tuya, WiZ, Smart Life etc.) directly from Home Assistant.
    - Synchronizes all available scenes per selected home structure.
    - Personal Google Assistant voice routines or trigger scripts without an executable cloud scene endpoint can be dispatched anytime via the [Google Assistant SDK](https://www.home-assistant.io/integrations/google_assistant_sdk/) (`google_assistant_sdk.send_text_command`).

  - **Security Systems**: Arm home, arm away, disarm Nest Secure and security alarms (`alarm_control_panel`).
  - **Sensors & Doorbells**: Motion, occupancy, contact, presence, sound, and doorbell press binary sensors (`binary_sensor`).

  - **Household Presence & Attendance Tracker**: Real-time Home & Away tracking (`device_tracker`) leveraging live Google HomeGraph `AreaPresenceStateTrait` and `AreaAttendanceStateTrait` (tracking whether *all household members* or individual members are present).
  - **Nest Aware Sound & Smoke/CO Alarm Sensing**: Acoustic smoke alarm, carbon monoxide, and glass break detection binary sensors for Nest speakers (`binary_sensor.xxx_rauch_co_alarmton`, disabled by default).
  - **Nest Aware Familiar Face Library**: Sensor exposing recognized familiar face names and counts per household (`sensor.xxx_bekannte_gesichter`, disabled by default).
  - **Gemini Activity Briefs**: Daily AI-generated activity summaries from Google Home Gemini AI (`sensor.xxx_home_briefs`, disabled by default).

- **🔄 Intelligent Home Assistant Loop Prevention & Dynamic Cleanup**:
  - Automatically identifies devices that originated from Home Assistant (e.g., via Nabu Casa / Cloud Sync).
  - Configurable toggle: **"Ignore devices synced from Home Assistant"** (default: `True`) to prevent duplicate entities and infinite automation loops.
  - **Dynamic Entity & Device Registry Purge**: When deselecting a home or switching third-party representation modes, stale or orphaned entities and devices are automatically and cleanly removed from Home Assistant's entity registry without leaving ghost entities.

- **🏛️ Google Home Cloud Architecture, Capabilities & Third-Party Control**:
  - **Universal Capability & Attribute Extraction**: The integration dynamically inspects all Google HomeGraph key-value pairs (`message20` and `message30`), uncovering hidden capabilities across all your devices:
    - *Smart TVs*: Available streaming apps (`availableApplications`), HDMI inputs (`availableInputs`), supported media types, and toggle states.
    - *Robot Vacuums*: Configured cleaning zones (`availableZones`) and pause capabilities (`pausable`).
  - **HomeGraph Discovery & Third-Party Architecture (3 Modes in Options Flow)**:
    - **`readonly_sensors` (Default & Recommended)**: Cloud devices and specialized speaker/clock traits are represented as clean, descriptive status sensors (`sensor.xxx_status`) with real-world dynamic states (e.g. `on (75%)`, `cleaning`, `docked`). No duplicate control entities are created.
    - **`control_entities`**: Exposes controllable entities (`light`, `fan`, `switch`, `cover`, `vacuum`, `climate`) reflecting live telemetry via Google HomeGraph without dispatching outbound voice commands.
    - **`assistant_sdk_control`**: Dynamically available if the official [Google Assistant SDK](https://www.home-assistant.io/integrations/google_assistant_sdk/) integration is installed. Universal text commands are automatically dispatched (e.g. `"Turn on night light on Wohnzimmer Uhr"`, `"Set fan speed on Bedroom Fan to 50%"`, `"Turn off Living Room Light"`) while maintaining real-time telemetry from Google HomeGraph!

- **⚡ Direct Local Speaker Communication**:
  - **Device identity repair**: Zero, broadcast, and malformed MAC addresses are excluded from device matching. On startup, the integration removes old placeholder MAC connections and repairs unambiguous merges reported in [issue #8](https://github.com/FaserF/ha-googlehome/issues/8), including disabled entities. It saves the affected identities and entity assignments in `.storage/google_home_device_registry_repair.<config_entry_id>` before making changes. Entity IDs and entity settings are preserved. Review areas and automations using device IDs after a split; the original device ID is retained for one device. Incomplete discovery or shared ownership defers the split until a later reload instead of guessing.
  - Direct local HTTPS/REST polling and control for speakers within your local network (no cloud delay for alarms/timers).
  - Automatic token management and background recovery when local authorization tokens expire.
  - Zeroconf local IP resolution with intelligent caching & dynamic discovery.
  - Concurrently polled endpoints to minimize latency and eliminate timeout freezes.

- **Native User-Friendly Configuration**:
  - Clear multi-step Config Flow:
    - **Token Authentication (Recommended)**: 100% reliable 30-second setup using a browser token from Google setup page, automatically exchanged for a permanent Master Token.
    - **[Google Auth Hub Add-on](https://github.com/FaserF/hassio-addons/tree/master/googlehome)** *(formerly Google Home Token Hub)*: Automatic setup via Add-on (auto-discovered via Supervisor, auto-wakes when stopped, in-HA login/2FA + Live Browser Ingress fallback, silent background token recovery, and 4-option Reauth/Reconfigure wizard).

- **Alarm & Timer Management**:
  - **Next Alarm Sensor**: Native timestamp sensor (`datetime | None`) with full alarm list, repeat days, and status in state attributes.
  - **Next Timer Sensor**: Native timestamp sensor with duration, remaining time, and state details.
  - **Set Timer (`number`) & Set Alarm (`time`) Entities**: When *Hybrid mode* is configured with *Google Assistant SDK execution*, dedicated `number` (duration in minutes) and `time` (alarm clock time) entities are exposed per local speaker to schedule timers and alarms directly at the targeted device via voice command forwarding. Automatically cleaned up when SDK mode is disabled.
  - **Delete Buttons**: Convenient **Delete All Alarms** and **Delete All Timers** buttons (`button.xxx_alle_wecker_loschen` & `button.xxx_alle_timer_loschen`, disabled by default) to purge all active alarms and timers with one click.
  - **Native Bus Events**: Automatically fires `google_home_timer_finished` and `google_home_alarm_triggered` on the Home Assistant event bus for easy automations.
  - Dedicated entity services to delete alarms, delete timers, broadcast local announcements, and set alarm volume via automations or dashboard buttons.

- **Diagnostics & Network Info**:
  - **Device IP Sensor**: Diagnostic sensor exposing speaker IP, hardware model, availability, and tokens.
  - **Wi-Fi Network Sensor**: Shows connected Wi-Fi SSID with signal strength (RSSI in dBm) and IP in attributes.
  - **Bluetooth Sensor**: Diagnostic sensor exposing the speaker local Bluetooth MAC address.
  - Full English, German, and Greek (`de`, `en`, `el`) native translations.

</details>

---

<!-- ha-marketplace:exclude-start -->
## 📦 Installation

### Via Home Assistant Marketplace (fka HACS) (Recommended)


1. Click the "Add Repository" button above, or open **Marketplace** (or **Home Assistant Marketplace (fka HACS)** in older versions) in Home Assistant.
2. Click on the 3 dots in the top right corner and select **Custom repositories**.
3. Add the repository URL: `https://github.com/FaserF/ha-googlehome` with category **Integration**.
4. Search for **Google Home**, click **Download**, and restart Home Assistant.

### Manual Installation

1. Download `google_home.zip` from the [Latest Release](https://github.com/FaserF/ha-googlehome/releases).
2. Unpack and copy the `custom_components/google_home` folder to your Home Assistant `custom_components` directory.
3. Restart Home Assistant.

---

<details>
<summary><strong>🔄 Migration from <a href="https://github.com/leikoilja/ha-google-home">leikoilja/ha-google-home</a></strong></summary>

Already running the original community integration by [@leikoilja](https://github.com/leikoilja)? **Migration is fully automatic — no manual steps required.**

### How it works

Both integrations use the same `google_home` domain. When you replace the files and restart Home Assistant, the new integration detects your existing config entry by its legacy schema (VERSION 1, no `auth_method` key) and automatically migrates it:

| What is migrated | Notes |
|---|---|
| **Google Account Email** (`username`) | Carried over 1:1 |
| **Master Token** (`aas_et/...`) | Carried over 1:1 |
| **Password** | Carried over if no master token was present |
| **Android ID** | Carried over 1:1 |
| **Polling interval** (`update_interval`) | Mapped to `local_update_interval`; enforced min 60s |
| **Operation mode** | Defaulted to **Local Only** (safe, identical to original behavior) |
| **Entity IDs & device registry** | All existing entities keep their IDs — no automations break |

### Migration steps

1. **Remove** the old integration files (or let Marketplace/HACS replace them):
   - Via **Marketplace / Home Assistant Marketplace (fka HACS)**: Add `https://github.com/FaserF/ha-googlehome` as a Custom Repository → Download → overwrite.
   - Manually: copy the new `custom_components/google_home/` folder, replacing the old one.
2. **Restart** Home Assistant.
3. ✅ Done — the migration runs silently on startup. Check **Settings → System → Logs** for a `"Successfully auto-migrated leikoilja entry"` confirmation line.

> **Tip:** After migration the integration starts in **Local Only** mode (identical to leikoilja). To unlock cloud device support (lights, fans, thermostats, cameras, locks, vacuums, routines, etc.), go to **Settings → Devices & Services → Google Home → Configure** and switch the Operation Mode to **Hybrid (Local & Cloud)**.

</details>

---

<details>
<summary><strong>📊 Comparison with leikoilja/ha-google-home</strong> <em>(as of 2026-08-27)</em></summary>

Both integrations share the same `google_home` domain and the same underlying library ([glocaltokens](https://github.com/leikoilja/glocaltokens)) to obtain local auth tokens.

### 🏗️ Architecture & Setup

| Feature | **This integration** | [leikoilja/ha-google-home](https://github.com/leikoilja/ha-google-home) |
|---|---|---|
| **Operation modes** | ✅ Three modes: `local`, `cloud`, `hybrid` (configurable in Options Flow) | ❌ Local-only |
| **Authentication methods** | ✅ Browser token (recommended), Add-on (auto-detected) | ✅ Username + password (glocaltokens) |
| **Multi-account support** | ✅ Multiple distinct Google accounts per HA instance | ❌ One account per entry |
| **Multi-home (structure) filtering** | ✅ Selectively sync specific homes; stable UUID binding | ❌ No concept of homes/structures |
| **Zeroconf discovery** | ✅ `_googlecast._tcp.local.` + `_googlezone._tcp.local.` | ✅ `_googlecast._tcp.local.` |
| **HA-loop prevention** | ✅ Filters out devices synced from HA (configurable) | ❌ Not present |
| **Dynamic entity/device cleanup** | ✅ Stale entities auto-removed when homes are deselected | ❌ Not present |
| **Update intervals** | ✅ Separate local (120s default) and cloud (300s default) | ⚠️ Single interval (default 180s, configurable) |
| **Maintenance status** | ✅ Actively maintained (2025–2026) | ⚠️ Unmaintained since ~2023 |

### 🔌 Platforms & Entity Types

| Platform | **This integration** | **leikoilja** |
|---|---|---|
| `sensor` | ✅ Alarms, Timers, Device Info, Wi-Fi SSID/RSSI, Bluetooth MAC, Familiar Faces, Gemini Briefs, cloud status sensors | ✅ Alarms, Timers, Device Info (IP) |
| `switch` | ✅ Do Not Disturb + cloud smart plug/switch control | ✅ Do Not Disturb only |
| `number` | ✅ Media Volume, Alarm Volume | ✅ Alarm Volume only |
| `button` | ✅ Reboot, Delete All Alarms, Delete All Timers | ❌ Not present |
| `binary_sensor` | ✅ Motion, occupancy, contact, presence, doorbell, smoke/CO (Nest Aware) | ❌ Not present |
| `light` | ✅ Lights, dimmers, RGB, color temp, Smart Clock nightlight | ❌ Not present |
| `fan` | ✅ Power, oscillation, speed % (fans & air purifiers) | ❌ Not present |
| `media_player` | ✅ Real-time state, volume, mute, play/pause, inputs, app listing | ❌ Not present |
| `climate` | ✅ Nest Thermostat/AC (setpoint, humidity, HVAC mode) | ❌ Not present |
| `lock` | ✅ Google Home / Nest x Yale locks | ❌ Not present |
| `cover` | ✅ Blinds, garage doors (open/close/position) | ❌ Not present |
| `camera` | ✅ Live streams for Nest Cam / Doorbell | ❌ Not present |
| `vacuum` | ✅ Start/stop/dock, zone metadata | ❌ Not present |
| `alarm_control_panel` | ✅ Nest Secure (arm home/away/disarm) | ❌ Not present |
| `scene` | ✅ Trigger Google Home routines & automations | ❌ Not present |
| `event` | ✅ Speaker Alarm & Timer state transitions (`ringing`, `snoozed`, `stopped`) | ✅ Speaker Alarm & Timer state transitions (`ringing`, `snoozed`, `stopped`) |
| `device_tracker` | ✅ Household presence (HomeGraph AreaPresenceState) & Local Bluetooth presence tracker via speaker scanning (IRK / MAC) | ✅ Local Bluetooth presence tracker via speaker scanning (IRK / MAC) |

### 📡 Data Sources

| | **This integration** | **leikoilja** |
|---|---|---|
| **Local speaker API** | ✅ Alarms, timers, volume, DND, night mode, reboot, Wi-Fi, Bluetooth | ✅ Same local endpoints |
| **Google HomeGraph (Cloud)** | ✅ Full device graph, traits, telemetry for all smart home device types | ❌ Not present |
| **Third-party entity modes** | ✅ `readonly_sensors` / `control_entities` / `assistant_sdk_control` | ❌ Not applicable |
| **Google Assistant SDK integration** | ✅ Optional – auto-detects installed SDK and dispatches voice commands | ❌ Not present |

### ⚡ Events & Services

| | **This integration** | **leikoilja** |
|---|---|---|
| **HA event bus events** | ✅ `google_home_timer_finished`, `google_home_alarm_triggered` | ❌ Not present |
| **Services** | `reboot_device`, `delete_alarm`, `delete_timer`, `delete_all_alarms`, `delete_all_timers`, `refresh_devices`, `set_alarm_volume`, `broadcast` | `reboot_device`, `delete_alarm`, `delete_timer`, `delete_all_alarms`, `delete_all_timers`, `refresh_devices` |
| **`broadcast` service** | ✅ Local TTS announcement via speaker | ❌ Not present |
| **`set_alarm_volume` service** | ✅ Yes | ❌ Not present |

### 🌍 Maintenance & Quality

| | **This integration** | **leikoilja** |
|---|---|---|
| **Marketplace / Home Assistant Marketplace (fka HACS) status** | ⚠️ Custom repository | ✅ Official default |
| **Diagnostics support** | ✅ Yes | ❌ Not present |
| **Repairs support** | ✅ Built-in Home Assistant Repairs flow | ✅ Repairs flow |
| **Translations** | ✅ 27 languages (English, German, and 25 community translations) | ✅ English + community translations |
| **Type hints / mypy + ruff CI** | ✅ Full | ✅ Basic |

</details>

---
<!-- ha-marketplace:exclude-end -->

## ⚙️ Configuration

1. In Home Assistant, go to **Settings** -> **Devices & Services** -> **Add Integration** -> **Google Home**.
2. Select your preferred authentication method:

### Option 1: Token Authentication (Recommended - 100% Reliable)

1. Open **[accounts.google.com/EmbeddedSetup](https://accounts.google.com/EmbeddedSetup)** in your browser and log in with your Google account.
2. *Note*: The final page will remain on a loading/blank screen (this is normal and indicates the token was created!).
3. Press **F12** (Developer Tools) -> **Application** (or Storage) -> **Cookies** (`https://accounts.google.com`).
4. Copy the value of the **`oauth_token`** cookie (starts with `oauth2_4/...` or `1//...`).
5. Enter your **Google Email Address**, paste the token into the **Token** field, and click **Submit**.
6. ✨ **Done!** The integration automatically exchanges this token for a permanent Master Token (`aas_et/...`) in the background.

*(If you already have a permanent Master Token starting with `aas_et/...`, you can also paste it directly into the Token field).*

### Option 2: Google Auth Hub Add-on (Automated Setup)

1. Install the **[Google Auth Hub Add-on](https://github.com/FaserF/hassio-addons/tree/master/googlehome)** *(formerly Google Home Token Hub)* from the [FaserF Add-on Repository](https://github.com/FaserF/hassio-addons).
2. Home Assistant automatically discovers the add-on via Supervisor — or if it is stopped, selecting the **Google Auth Hub Add-on** method in the Config Flow automatically wakes it up.
3. Log in directly inside the Home Assistant dialog (Email + Password, direct token, or toggle **Open Google Auth Hub Ingress Web UI** for the interactive Live Browser with 2FA/CAPTCHA support).
4. Once the Master Token is acquired, the integration lets you stop or uninstall the add-on to conserve RAM/CPU, or keep it running for silent background token recovery.
5. **Re-authentication & Account Switching**: Use the **Reconfigure** menu (or the **Re-authenticate / Switch Account now** toggle in Options) at any time for a guided 4-option wizard: sync from a running add-on, log in directly in HA, open the Ingress Live Browser, or enter a token manually.

---

## 🛠️ Options Flow

You can customize your integration settings at any time without reinstalling:

1. Navigate to **Settings** -> **Devices & Services** -> **Google Home**.
2. Click **Configure** on the integration card.
3. Available options:
   - **Operation Mode**: Switch between *Hybrid (Local & Cloud)*, *Local Only*, or *Cloud Only*.
   - **Third-Party Devices Representation**:
     - **Read-Only Status Entities & Attributes**: Third-party partner devices (Xiaomi/Tuya/Hue/Smart Life) are represented as clean diagnostic status sensors (`sensor.xxx_status`) with live state, brightness, fan speed, and attributes without duplicate control entities. (Default when Google Assistant SDK is not configured).
     - **Control Entities with Google Assistant SDK Execution**: Third-party devices are mapped as native HA control domains (`fan`, `light`, `switch`, `cover`, `vacuum`, `climate`) that automatically dispatch voice commands through the official [Google Assistant SDK](https://www.home-assistant.io/integrations/google_assistant_sdk/) while synchronizing live state from Google Cloud. (Automatically preselected when Assistant SDK is installed!).
     - **Control Entities without Execution**: Exposes native control entities tracking live HomeGraph state without sending outbound voice commands.

   - **Google Homes to synchronize**: Select or deselect individual homes/structures.
   - **Linked services to exclude**: Skip cloud devices and routines from providers such as Lutron or Philips Hue when they are already integrated directly in Home Assistant. Leave empty to include all services. This does not unlink the service from Google Home or affect its native Home Assistant integration. Removing an exclusion imports the devices again on reload. Local speaker polling is unaffected.
   - **Ignore devices synced from Home Assistant**: Toggle loop prevention on/off.
   - **Local Speaker Polling Interval**: Adjust local LAN speaker polling frequency (min: 5s, default: 120s / 2 min).
   - **Cloud HomeGraph Polling Interval**: Adjust cloud HomeGraph synchronization frequency (min: 60s, default: 300s / 5 min).
   - **Known Hosts**: Enter static IP addresses of Google Home speakers or displays located across different VLANs or subnets where mDNS broadcast traffic cannot cross network boundaries.
   - **Bluetooth Tracking**: Enable or disable local Bluetooth presence scanning on Google Home speakers.
   - **Speakers excluded from Bluetooth scanning**: Exclude individual speakers from scanning.
   - **Master Token**: View or update your Master Token if you refreshed credentials.
   - **Re-authenticate / Switch Account now**: Trigger the guided 4-option re-authentication wizard directly from Options.

### 📱 Tracked Bluetooth Devices (Subentries)

Track Bluetooth devices (smartphones, fitness trackers, BLE beacons) using your Google Home speakers as distributed room scanners:

1. Navigate to **Settings** -> **Devices & Services** -> **Google Home**.
2. Click **Add Subentry** (or **Track Bluetooth Device**).
3. Enter the device **Name**, and either:
   - **IRK (Identity Resolving Key)**: For modern smartphones (iOS & Android) that rotate their Bluetooth MAC address every few minutes for privacy.
   - **Static MAC Address**: For beacon tags, smartwatches, or peripherals with fixed MAC addresses (`AA:BB:CC:DD:EE:FF`).
4. Set an optional **Additional Departure Delay** (0s to 15m) to prevent brief signal dips from marking the device as away.

---

## ⚡ Automation Events & Event Entities

The integration provides both modern Home Assistant **Event Entities** (`event`) and native event bus signals:

### 1. Modern Event Entities (`event`)

Each speaker provides dedicated event entities that fire state changes when alarms or timers change status:

- **`event.<speaker>_alarm_events`**: Event types: `ringing`, `snoozed`, `stopped`.
- **`event.<speaker>_timer_events`**: Event types: `ringing`, `stopped`.

Example state-based automation:

```yaml
trigger:
  - platform: state
    entity_id: event.kitchen_speaker_timer_events
    attribute: event_type
    to: ringing
action:
  - action: light.flash
    target:
      entity_id: light.kitchen_counter
```

### 2. Event Bus Signals

Legacy event bus events remain supported:

- **`google_home_timer_finished`**: Fired when a timer finishes on a speaker. Includes `label`, `duration`, and `duration_seconds`.

  ```yaml
  trigger:
    - platform: event
      event_type: google_home_timer_finished
      event_data:
        device_name: "Kitchen Speaker"
        label: "pizza in oven"
  ```

- **`google_home_alarm_triggered`**: Fired when an alarm goes off.

  ```yaml
  trigger:
    - platform: event
      event_type: google_home_alarm_triggered
  ```

---

## 🧱 Services

| Service | Description | Parameters |
|---|---|---|
| `google_home.delete_alarm` | Deletes a specific alarm from a Google Home device | `alarm_id`, `skip_refresh` |
| `google_home.delete_timer` | Deletes a specific timer from a Google Home device | `timer_id`, `skip_refresh` |
| `google_home.delete_all_alarms` | Deletes all active alarms from targeted Google Home devices | `entity_id`, `skip_refresh` |
| `google_home.delete_all_timers` | Deletes all active timers from targeted Google Home devices | `entity_id`, `skip_refresh` |
| `google_home.set_alarm_volume` | Sets the alarm and timer volume (0-100%) | `volume` |
| `google_home.broadcast` | Broadcasts an announcement locally to a Google Home speaker | `message` |
| `google_home.reboot_device` | Reboots the Google Home speaker | `entity_id` |
| `google_home.refresh_devices` | Triggers an immediate coordinator refresh | - |

---

## ⚠️ Known Limitations & Technical Details

- **Speaker Timers & Alarms Scheduling**:
  - **Reading & Deleting**: Real-time monitoring (`sensor.<speaker>_alarms`, `sensor.<speaker>_timers`), event firing (`google_home_timer_finished`, `google_home_alarm_triggered`), and deletion (`delete_alarm`, `delete_timer`, delete-all buttons) work **100% locally** via the speaker's port 8443 API.
  - **Creating Timers/Alarms via Home Assistant**: Google does **not** expose an API endpoint (neither local nor cloud HomeGraph) to create/set timers or alarms programmatically on Google Home / Nest speakers. Creating timers/alarms must be spoken directly to the speaker or scheduled natively via Google Assistant voice input.
- **Third-Party Devices in Google Home**:
  - Devices synced into Google Home from proprietary cloud integrations (e.g. Tuya, Smart Life, Dreame) can either be monitored as read-only sensors or controlled via Home Assistant's Google Assistant SDK integration or direct cloud commands depending on the selected Third-Party Mode in the Options Flow.
- **Smart Clock Nightlight (Lenovo Smart Clock, etc.) State Tracking**:
  - Google's HomeGraph cloud protobuf does not expose a separate telemetry state for the built-in nightlight on Smart Clock speakers (the general `OnOff` state in HomeGraph represents media player/playback power, not the nightlight).
  - The integration tracks and persists the **last known state triggered via Home Assistant** (stored in persistent Home Assistant storage). When you toggle the nightlight or adjust brightness from Home Assistant (via Google Assistant SDK or direct cloud commands), the integration remembers and preserves this state across coordinator polls and Home Assistant restarts. Physical touches directly on the clock or external voice commands issued outside Home Assistant cannot be reported back by Google's cloud API.

---

## ❤️ Support & Sponsoring

If you appreciate this integration and want to support ongoing maintenance:

- [GitHub Sponsors](https://github.com/sponsors/FaserF)
- [PayPal](https://paypal.me/FaserF)

---

## 💖 Credits & Acknowledgements

A huge thank you to **[@leikoilja](https://github.com/leikoilja)**, **[@KapJI](https://github.com/KapJI)**, **[@IoannisArmamentos](https://github.com/IoannisArmamentos)**, **[@Lash-L](https://github.com/Lash-L)**, **[@marcusds](https://github.com/marcusds)**, **[@nikwilliamson](https://github.com/nikwilliamson)**, and the entire community of contributors to the original [ha-google-home](https://github.com/leikoilja/ha-google-home) repository.

The original concept, reverse engineering, and foundational local API interactions were pioneered by their outstanding work. In particular, this integration incorporates and adapts key features, bug fixes, and improvements introduced across upstream releases (v1.14.0 through v1.17.0+):

- **Event Entities**: Dedicated `event` platform for speaker alarm & timer state transitions (`ringing`, `snoozed`, `stopped`).
- **Bulk Action Services**: `delete_all_alarms` and `delete_all_timers` entity services with instant UI action buttons.
- **Diagnostic Attributes**: Live device telemetry integrated directly into existing entities (device uptime, Wi-Fi SSID, Wi-Fi RSSI signal strength, BSSID, and remaining duration for paused timers).
- **Bluetooth Device Tracking**: Subentry-based Bluetooth tracker supporting both static MAC and Resolving Private Addresses via Identity Resolving Keys (IRK) with `bluetooth-data-tools`.
- **Cross-VLAN Known Hosts**: Direct IP configuration to reliably discover speakers located on separate subnets or VLANs when mDNS does not cross network boundaries.
- **Home Assistant Repairs & Modern UI**: Built-in repairs flows for polling and update intervals, standard `icons.json` definitions, and quality scale adherence.
- **Global Localization**: Community translation files spanning 27 languages.

---

## 🔌 Recommended Hardware & Ecosystem Links

| Device / Service | Integration Use Case | Link |
| :--- | :--- | :--- |
| **Home Assistant Green & Official Hardware** | Recommended hardware foundation for local Home Assistant integrations | [Official Device Page →](https://fabiseitz.de/go/ha-hardware) |
| **Home Assistant Connect ZBT-1 (Zigbee / Thread)** | Local Zigbee2MQTT, ZHA & Matter-over-Thread wireless mesh | [Official Device Page →](https://fabiseitz.de/go/ha-zigbee) |

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
<!-- readme:custom-end -->

<!-- readme:install-start -->
<!-- ha-marketplace:exclude-start -->
## 📦 Installation

### Home Assistant Marketplace (fka HACS) (Recommended)

1. Open **Home Assistant Marketplace** (or **HACS**) in Home Assistant.
2. Search for **ha-googlehome** (or add `https://github.com/FaserF/ha-googlehome` as a custom repository).
3. Download the integration and restart Home Assistant.
4. Add the integration via **Settings → Devices & Services → Add Integration** (`google_home`).

<!-- ha-marketplace:exclude-end -->
<!-- readme:install-end -->

<!-- readme:support-start -->
## ❤️ Support This Project

> I maintain this project in my **free time** — bug hunting, new features, and testing on real hardware. Every donation helps keep open-source projects independent and 100% free.

<div align="center">

[![GitHub Sponsors](https://img.shields.io/badge/Sponsor%20on-GitHub-%23EA4AAA?style=for-the-badge&logo=github-sponsors&logoColor=white)](https://github.com/sponsors/FaserF)&nbsp;&nbsp;
[![PayPal](https://img.shields.io/badge/Donate%20via-PayPal-%2300457C?style=for-the-badge&logo=paypal&logoColor=white)](https://paypal.me/FaserF)

</div>
<!-- readme:support-end -->

<!-- readme:footer-start -->
## 🤖 Autonomous Agent Commands

Interact with `faserf-hermes-agent[bot]` in issues and pull requests:

- `@faserf-hermes-agent review` — Request an on-demand automated code review.
- `@faserf-hermes-agent resolve` — Request autonomous investigation and bugfix PR generation.
- `@faserf-hermes-agent help` — Display supported commands and capabilities.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome via the [issues page](https://github.com/FaserF/ha-googlehome/issues).

## 📄 License

Distributed under the [MIT License](LICENSE).
<!-- readme:footer-end -->
