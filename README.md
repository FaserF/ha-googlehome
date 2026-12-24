<!-- readme:header-start -->
<!-- ha-marketplace:exclude-start -->
<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=03a9f4&height=200&section=header&text=Google%20Home&fontSize=44&fontColor=ffffff&fontAlignY=40&desc=Complete%20Google%20Home%20%26%20Nest%20ecosystem%20for%20Home%20Assistant%3A%20Local%20speaker%20control%20%28alarms...&descAlignY=68&descSize=18" alt="Google Home Banner" width="100%">
</p>
<!-- ha-marketplace:exclude-end -->

# Google Home

<!-- ha-marketplace:exclude-start -->
[![CI](https://github.com/FaserF/ha-googlehome/actions/workflows/ci.yml/badge.svg)](https://github.com/FaserF/ha-googlehome/actions/workflows/ci.yml)
[![Downloads (Current release)](https://img.shields.io/github/downloads/FaserF/ha-googlehome/latest/google_home.zip?label=Downloads%20(Current%20release)&style=flat-square)](https://github.com/FaserF/ha-googlehome/releases)
[![GitHub Release](https://img.shields.io/github/v/release/FaserF/ha-googlehome?style=flat-square)](https://github.com/FaserF/ha-googlehome/releases)
[![License](https://img.shields.io/github/license/FaserF/ha-googlehome.svg?style=flat-square)](LICENSE)
[![Home Assistant Marketplace (fka HACS)](https://img.shields.io/badge/HA-Marketplace-blue.svg?style=flat-square)](https://my.home-assistant.io/redirect/marketplace_repository/?repository=FaserF/ha-googlehome&category=integration)
[![Add to Home Assistant](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=google_home)
[![Documentation](https://img.shields.io/badge/docs-Astro_Starlight-blue.svg?style=flat-square)](https://faserf.github.io/ha-googlehome/)
<!-- ha-marketplace:exclude-end -->

Complete Google Home & Nest ecosystem for Home Assistant: Local speaker control (alarms, timers), full Cloud device mapping (fans, lights, switches, media players), routines & household presence.

## 🧭 Quick Links

| | | | |
| :--- | :--- | :--- | :--- |
| [📖 Docs](https://faserf.github.io/ha-googlehome/) | [✨ Features](#-features) | [📦 Installation](#-installation) | [🐛 Issues](https://github.com/FaserF/ha-googlehome/issues) |
| [🏠 All HA Projects](https://fabiseitz.de/ha) | [🤝 Contributing](#-contributing) | [❤️ Support](#-support-this-project) | [📄 License](#-license) |
<!-- readme:header-end -->

<!-- readme:docs-start -->
## 📖 Website, Live Demo & Documentation

> Explore the website & interactive documentation at **[https://faserf.github.io/ha-googlehome/](https://faserf.github.io/ha-googlehome/)** — featuring full-text search, dark/light mode, configuration guides, and FAQ.

[🛡️ Security](https://faserf.github.io/ha-googlehome/security/)
<!-- readme:docs-end -->

<!-- readme:auto-start -->

## 🏗️ Architecture Overview

Complete Google Home & Nest ecosystem for Home Assistant: Local speaker control (alarms, timers), full Cloud device mapping (fans, lights, switches, media players), routines & household presence. (`v1.3.1-dev0`)

- **Type:** `ha-integration`
- **Repository:** `https://github.com/FaserF/ha-googlehome`
- **HA Domain:** `google_home` (`local_polling`)
- **Detected CLI Flags:** 3 option(s)

## 📋 Prerequisites

- Home Assistant `2025.1.0+`
- HACS / Home Assistant Marketplace (recommended) or manual copy

## 🚀 Quickstart

1. Install via **Home Assistant Marketplace (fka HACS)** or copy `custom_components/google_home` into your HA `/config/custom_components/`.
2. Restart Home Assistant.
3. Go to **Settings → Devices & Services → Add Integration** and select **Google Home**.

## ⚙️ Configuration

| Key | Scope | Type | Description |
| :--- | :--- | :--- | :--- |
| `auth_method` | `config:user` | `string/auto` | Authentication Method |
| `username` | `config:token, config:addon_login` | `string/auto` | Google Account Email |
| `master_token` | `config:token, config:addon_login, options:init` | `string/auto` | Token (oauth2_4/... or aas_et/...) |
| `operation_mode` | `config:mode, options:init` | `string/auto` | Operation Mode |
| `third_party_entity_mode` | `config:mode, options:init` | `string/auto` | Third-Party Devices Representation |
| `selected_homes` | `config:mode, options:init` | `string/auto` | Google Homes to synchronize |
| `ignore_ha_synced_devices` | `config:mode, options:init` | `string/auto` | Ignore devices already synced from Home Assistant (prevents duplicate entities & automation loops) |
| `mute_sdk_nightlight` | `config:mode, options:init` | `string/auto` | Mute speaker during nightlight control via Assistant SDK (when no media is playing) |
| `excluded_services` | `config:mode, options:init` | `string/auto` | Linked services to exclude |
| `addon_host` | `config:addon` | `string/auto` | Add-on Host |
| `addon_port` | `config:addon` | `string/auto` | Add-on Port |
| `password` | `config:addon_login` | `string/auto` | Password (optional if providing token or using Ingress) |
| `open_ingress` | `config:addon_login, config:addon_2fa` | `string/auto` | Open Google Auth Hub Ingress Web UI (Live Browser) |
| `existing_action` | `config:addon_existing` | `string/auto` | Action |
| `two_factor_code` | `config:addon_2fa` | `string/auto` | Verification Code (SMS / Authenticator App) |
| `addon_action` | `config:addon_action` | `string/auto` | Action for Add-on |
| `reauth_action` | `config:reauth_addon, config:reauth_confirm, config:reauth_confirm_no_session, config:reauth_confirm_offline` | `string/auto` | Action |
| `privacy_accepted` | `config:privacy` | `string/auto` | I understand and accept this data processing |
| `sentinel_issues_opt_in` | `config:privacy` | `string/auto` | Optional: Share redacted error & diagnostic reports via HA Sentinel |
| `sentinel_analytics_opt_in` | `config:privacy` | `string/auto` | Optional: Share anonymous usage counters via HA Sentinel |
| `local_update_interval` | `options:init` | `option` | Local Speaker Polling Interval (seconds, min 5s, default 120s) |
| `cloud_update_interval` | `options:init` | `option` | Cloud HomeGraph Polling Interval (seconds, min 60s, default 300s) |
| `trigger_reauth` | `options:init` | `option` | Re-authenticate / Switch Account now (opens guided login flow) |
| `known_hosts` | `options:init` | `option` | Known hosts |

## 🔌 Services & Endpoints

**Home Assistant Services:** `google_home.broadcast`, `google_home.delete_alarm`, `google_home.delete_all_alarms`, `google_home.delete_all_timers`, `google_home.delete_timer`, `google_home.export_findmy_secrets`, `google_home.migrate_addon`, `google_home.reboot_device`, `google_home.refresh_devices`, `google_home.set_alarm_volume`

## 🔗 Automatic FaserF Ecosystem Connectors

| Connector | Protocol | Integration |
| :--- | :--- | :--- |
| **Home Assistant Supervisor / Core** | `native` | Standardized `faserf-ha-templates` / `faserf-addon-sdk` lifecycle & repairs |

## 🛠️ Troubleshooting

- `addon_no_session`: The Google Auth Hub Add-on has no active Master Token stored yet. Please log in first.
- `addon_not_logged_in`: The Google Auth Hub Add-on is running, but no token has been entered yet.
- `assistant_sdk_missing`: The official Google Assistant SDK integration is not installed or configured in Home Assistant. Please set up the Google Assistant SDK integration before enabling Assistant SDK control mode.
- `cannot_connect`: Failed to connect. Please check host, network, or service availability.
- `cannot_connect_addon`: Could not connect to Google Auth Hub Add-on. Make sure it is installed and running.
- `invalid_auth`: Invalid email address or credentials. Please verify your data.
- `invalid_email`: Please enter a valid Google email address (e.g. `name@gmail.com`).
- `invalid_master_token`: The token provided is invalid or expired. Please generate a fresh token from {setup_url}.
- `invalid_token_format`: Invalid token format. Token must start with 'aas_et/' (Master Token) or 'oauth2_4/' (Web OAuth Token).
- `invalid_url`: Invalid URL format.
- `missing_credentials`: Please enter your credentials.
- `missing_email_for_oauth`: Please enter your Google Account Email above.

<!-- readme:auto-end -->

<!-- readme:install-start -->
<!-- ha-marketplace:exclude-start -->
## 📦 Installation

### Home Assistant Marketplace (fka HACS) (Recommended)

1. Open **Home Assistant Marketplace** (or **HACS**) in Home Assistant.
2. Search for **ha-googlehome** (or add `https://github.com/FaserF/ha-googlehome` as a custom repository).
3. Download the integration and restart Home Assistant.
4. Add the integration via **Settings → Devices & Services → Add Integration** (`google_home`).

> 💡 **Browse all FaserF Home Assistant integrations & add-ons:** [https://fabiseitz.de/ha](https://fabiseitz.de/ha)

<!-- ha-marketplace:exclude-end -->
<!-- readme:install-end -->

<!-- readme:support-start -->
## ❤️ Support This Project

> I maintain this project in my **free time** — bug hunting, new features, and testing on real hardware. Every donation helps keep open-source projects independent and 100% free.

<div align="center">

[![GitHub Sponsors](https://img.shields.io/badge/Sponsor%20on-GitHub-%23EA4AAA?style=for-the-badge&logo=github-sponsors&logoColor=white)](https://github.com/sponsors/FaserF)&nbsp;&nbsp;
[![PayPal](https://img.shields.io/badge/Donate%20via-PayPal-%2300457C?style=for-the-badge&logo=paypal&logoColor=white)](https://paypal.me/FaserF)

</div>

More sponsorship options: [https://github.com/sponsors/FaserF](https://github.com/sponsors/FaserF)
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
