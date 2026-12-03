// -----------------------------------------------------------------------------
// A monitored Proximus appliance (Internet Box or TV decoder), exposed as one
// Gladys device with two read-only features: "Online" and the connection
// latency. Both blueprints of the integration are built by this factory.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { probe } from '../probe.js';

const logger = createLogger({ name: 'probe' });

export const FEATURE = { ONLINE: 'online', LATENCY: 'latency' };

// Scene trigger keys, declared in the manifest `scene_triggers`.
export const DEVICE_OFFLINE_TRIGGER = 'device_offline';
export const DEVICE_ONLINE_TRIGGER = 'device_online';

// Last known state per external_id: { online, latencyMs, checkedAt }. Only the
// poll updates the "transition" memory, see `lastNotified` below.
export const lastKnown = new Map();
const lastNotified = new Map();

/** Forget every reading (tests, and a config change that moves the target). */
export function resetStatus() {
  lastKnown.clear();
  lastNotified.clear();
}

/**
 * @param {{ key: string, platformId: string, name: object, hostKey: string, portKey: string }} spec
 */
export function createTarget({ key, platformId, name, hostKey, portKey }) {
  const blueprint = {
    key,
    label: name,
    sceneTriggers: [DEVICE_OFFLINE_TRIGGER, DEVICE_ONLINE_TRIGGER],

    // The decoder is optional: it is published once the user gave its address.
    isEnabled: (config) => Boolean(config[hostKey]),

    deviceExternalId(gladys) {
      return gladys.externalIds(key, platformId).device;
    },

    buildDevice(gladys) {
      const ids = gladys.externalIds(key, platformId);
      return {
        name: name.en,
        external_id: ids.device,
        // Gladys polls once a minute at most; slower intervals are applied
        // by skipping polls (see createPoller).
        poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
        features: [
          {
            name: `${name.en} online`,
            external_id: ids.feature(FEATURE.ONLINE),
            category: DEVICE_FEATURE_CATEGORIES.PRESENCE_SENSOR,
            type: DEVICE_FEATURE_TYPES.SENSOR.BINARY,
            min: 0,
            max: 1,
            read_only: true,
            has_feedback: false,
            keep_history: true,
          },
          {
            name: `${name.en} latency`,
            external_id: ids.feature(FEATURE.LATENCY),
            category: DEVICE_FEATURE_CATEGORIES.DURATION,
            type: DEVICE_FEATURE_TYPES.DURATION.INTEGER,
            unit: DEVICE_FEATURE_UNITS.MILLISECONDS,
            min: 0,
            max: 60_000,
            read_only: true,
            has_feedback: false,
            keep_history: true,
          },
        ],
      };
    },

    /** Probe the appliance, without publishing anything. */
    check(config) {
      return probe(config[hostKey], config[portKey], config.probe_timeout * 1000);
    },

    // Poll: probe, publish the states, fire a trigger on a transition.
    async onPoll(gladys, config) {
      if (!blueprint.isEnabled(config)) return;
      const result = await blueprint.check(config);
      await blueprint.publish(gladys, result);
      const ids = gladys.externalIds(key, platformId);
      const before = lastNotified.get(ids.device);
      lastNotified.set(ids.device, result.online);
      // The first reading only sets the baseline: no event at startup.
      if (before === undefined || before === result.online) return;
      logger.info(`${key} is now ${result.online ? 'online' : 'offline'}`);
      await gladys.publishSceneEvent(
        result.online ? DEVICE_ONLINE_TRIGGER : DEVICE_OFFLINE_TRIGGER,
        { device: ids.device, name: name.en },
      );
    },

    /** Publish a reading as device states and remember it for the widget. */
    async publish(gladys, { online, latencyMs }) {
      const ids = gladys.externalIds(key, platformId);
      lastKnown.set(ids.device, { online, latencyMs, checkedAt: Date.now() });
      const states = [
        { device_feature_external_id: ids.feature(FEATURE.ONLINE), state: online ? 1 : 0 },
      ];
      if (online) {
        states.push({ device_feature_external_id: ids.feature(FEATURE.LATENCY), state: latencyMs });
      }
      await gladys.publishStates(states);
    },
  };
  return blueprint;
}
