// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. This module provides the defaults and normalizes the
// received object, so the rest of the code never deals with `undefined`.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  // Proximus Internet Boxes answer on 192.168.1.1 by default; the web
  // interface listens on port 80.
  box_host: '192.168.1.1',
  box_port: 80,
  // The TV decoder has no default address: the user gives the one their
  // router assigns. Empty = decoder not monitored.
  decoder_host: '',
  // The decoder runs Android TV, whose remote service listens on 6466.
  decoder_port: 6466,
  probe_timeout: 3, // seconds
  // Seconds between two probes. Gladys polls at most once a minute: slower
  // intervals are applied by skipping polls (see createPoller).
  poll_frequency: 60,
};

const toPort = (value, fallback) => {
  const port = Number(value ?? fallback);
  return Number.isInteger(port) && port >= 1 && port <= 65535 ? port : fallback;
};

const toPositive = (value, fallback) => {
  const number = Number(value ?? fallback);
  return Number.isFinite(number) && number > 0 ? number : fallback;
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    // Config may arrive as strings from a form: force the types.
    box_host: String(raw.box_host ?? DEFAULT_CONFIG.box_host).trim() || DEFAULT_CONFIG.box_host,
    box_port: toPort(raw.box_port, DEFAULT_CONFIG.box_port),
    decoder_host: String(raw.decoder_host ?? '').trim(),
    decoder_port: toPort(raw.decoder_port, DEFAULT_CONFIG.decoder_port),
    probe_timeout: toPositive(raw.probe_timeout, DEFAULT_CONFIG.probe_timeout),
    poll_frequency: toPositive(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency),
  };
}
