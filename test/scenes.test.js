import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { internetBox } from '../src/devices/index.js';
import { resetStatus } from '../src/devices/target.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { closedPort, listen } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
test.beforeEach(() => resetStatus());

test('check_now answers every declared output when the box answers', async () => {
  const server = await listen();
  try {
    const gladys = createFakeGladys();
    const config = normalizeConfig({ box_host: '127.0.0.1', box_port: server.port });
    const out = await SCENE_ACTIONS.check_now(gladys, { fields: {}, config });
    assert.equal(out.online, true);
    assert.ok(out.latency_ms >= 1);
    const declared = manifest.scene_actions[0].outputs.map((o) => o.key);
    assert.deepEqual(Object.keys(out).sort(), declared.sort());
    assert.equal(gladys.fake.sceneEvents.length, 0, 'an action never fires a trigger');
  } finally {
    await server.close();
  }
});

test('check_now reports an offline device for one chosen device', async () => {
  const gladys = createFakeGladys();
  const config = normalizeConfig({
    box_host: '127.0.0.1',
    box_port: await closedPort(),
    probe_timeout: 1,
  });
  const out = await SCENE_ACTIONS.check_now(gladys, {
    fields: { device: internetBox.deviceExternalId(gladys) },
    config,
  });
  assert.deepEqual(out, { online: false, latency_ms: 0 });
});

test('the scene triggers carry the filter and variables the poll sends', () => {
  for (const trigger of manifest.scene_triggers) {
    assert.ok(trigger.fields.some((f) => f.key === 'device'));
    assert.deepEqual(trigger.variables.map((v) => v.key).sort(), ['device', 'name']);
  }
});
