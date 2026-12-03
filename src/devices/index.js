// -----------------------------------------------------------------------------
// Device registry: the Proximus Internet Box and the (optional) TV decoder.
// Each blueprint exposes `key`, `deviceExternalId`, `buildDevice`, `isEnabled`,
// `check`, `publish`, `onPoll` and `sceneTriggers` (see target.js).
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createTarget } from './target.js';

// Platform ids are fixed: a home has one box and one decoder here, and an
// external id must never change (history, scenes and dashboards hang on it).
export const internetBox = createTarget({
  key: 'internet-box',
  platformId: 'main',
  name: { en: 'Proximus Internet Box' },
  hostKey: 'box_host',
  portKey: 'box_port',
});

export const tvDecoder = createTarget({
  key: 'tv-decoder',
  platformId: 'main',
  name: { en: 'Proximus TV decoder' },
  hostKey: 'decoder_host',
  portKey: 'decoder_port',
});

export const DEVICE_BLUEPRINTS = [internetBox, tvDecoder];

// Every scene trigger key the devices fire: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = [...new Set(DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers))];

/** Discovery payload: the box always, the decoder once its address is set. */
export function buildDiscoveredDevices(gladys, config) {
  return DEVICE_BLUEPRINTS.filter((bp) => bp.isEnabled(config)).map((bp) =>
    bp.buildDevice(gladys, config),
  );
}

/** Find the blueprint that owns a device, from its external_id. */
export function findBlueprintByDevice(gladys, device) {
  return DEVICE_BLUEPRINTS.find((bp) => bp.deviceExternalId(gladys) === device.external_id);
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher: route the poll to the owner blueprint, at
 * the refresh interval of the config (`poll_frequency`, in seconds).
 * Resolves `true` when the device was read, `false` when skipped. A read that
 * throws is retried at the next poll.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const blueprint = findBlueprintByDevice(gladys, device);
    if (!blueprint || typeof blueprint.onPoll !== 'function') {
      return false;
    }
    const now = Date.now();
    const lastRead = lastReads.get(device.external_id);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await blueprint.onPoll(gladys, config);
    lastReads.set(device.external_id, now);
    return true;
  };
}

/**
 * Probe every monitored appliance now and publish the readings. Used by the
 * `check_now` scene action, the widget button and the configuration button.
 * It never fires scene triggers: a scene must not loop through its own action
 * (the next poll reports the transition).
 * @param {string} [externalId] limit the check to one device
 * @returns {Promise<Array<{ blueprint: object, online: boolean, latencyMs: number | null }>>}
 */
export async function checkNow(gladys, config, externalId) {
  const targets = DEVICE_BLUEPRINTS.filter(
    (bp) => bp.isEnabled(config) && (!externalId || bp.deviceExternalId(gladys) === externalId),
  );
  return Promise.all(
    targets.map(async (blueprint) => {
      const result = await blueprint.check(config);
      await blueprint.publish(gladys, result);
      return { blueprint, ...result };
    }),
  );
}
