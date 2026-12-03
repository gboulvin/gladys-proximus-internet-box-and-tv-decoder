# Proximus

Monitor your Proximus Internet Box and TV decoder (Belgium) from Gladys.

## What it does

The integration checks, from your home network, that the **Internet Box** and the **TV decoder** answer. Nothing leaves your home: no account, no cloud. It opens a TCP connection to each device and measures the response time. Proximus offers no public API for these devices, so remote control of the decoder (channels, volume) is **not** supported.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Proximus** and click **Install**.
3. Wait for the container to start.

## Configuration

- **Internet Box address / port**: `192.168.1.1` and `80` by default.
- **TV decoder address / port**: the decoder's IP (see your box's device list; reserve it in the box so it does not change). Port `6466` is the Android TV remote service. A decoder in deep standby may show as offline.
- **Timeout** and **check interval** (one minute minimum).

Use **Test the connection** to verify your settings.

## Devices

Each monitored device has an **online** sensor and a **latency** sensor (ms), with history.

## Scenes and dashboards

- Triggers: **Device went offline** and **Device back online** (filter by device; variables `name` and `device`). Nothing fires at startup.
- Action: **Check the connection now** (outputs `online` and `latency_ms`).
- Widget **Proximus status**: state, latency and a _Check now_ button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-proximus-internet-box-and-tv-decoder/issues).
