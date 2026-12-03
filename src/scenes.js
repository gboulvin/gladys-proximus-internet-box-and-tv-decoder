// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js with `gladys.onSceneAction(key, ...)`. Scene TRIGGERS
// (`device_offline`, `device_online`) are fired by the poll, see
// src/devices/target.js.
//
// A scene action never fires a scene event itself: a scene bound to that event
// would loop through the integration.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { checkNow } from './devices/index.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // `fields.device` is optional: without it every monitored appliance is
  // probed. Outputs: whether everything probed answered, and the slowest
  // latency (0 when something is offline).
  async check_now(gladys, { fields, config }) {
    logger.info(`Scene action check_now <- ${fields.device ?? 'all devices'}`);
    const results = await checkNow(gladys, config, fields.device || undefined);
    const online = results.length > 0 && results.every((r) => r.online);
    const latencyMs = online ? Math.max(...results.map((r) => r.latencyMs)) : 0;
    return { online, latency_ms: latencyMs };
  },
};
