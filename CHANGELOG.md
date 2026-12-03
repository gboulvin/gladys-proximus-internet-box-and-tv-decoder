# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.0] - 2026-12-03

### Added

- Local monitoring of the Proximus Internet Box and TV decoder (Belgium): online and latency sensors, TCP reachability probe, no cloud.
- Scene triggers `device_offline` and `device_online`, scene action `check_now`, dashboard widget `proximus_status`, "Test the connection" button.
- Manifest texts, documentation and messages in English, French, German and Spanish; `countries: BE`, `transports: local`.
- Cover image drawn for the integration.

### Removed

- The template's demo devices, weather provider, demo scene entries and widget.

[Unreleased]: https://github.com/gboulvin/gladys-proximus-internet-box-and-tv-decoder/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/gboulvin/gladys-proximus-internet-box-and-tv-decoder/releases/tag/v1.1.0
