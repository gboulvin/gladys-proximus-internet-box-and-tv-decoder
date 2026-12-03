import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  checkNow,
  createPoller,
  findBlueprintByDevice,
  internetBox,
  tvDecoder,
} from '../src/devices/index.js';
import { resetStatus } from '../src/devices/target.js';
import { normalizeConfig } from '../src/config.js';
import { probe } from '../src/probe.js';
import { closedPort, listen } from './helpers.js';

const gladys = createFakeGladys();

test.beforeEach(() => resetStatus());

const configFor = async (up, extra = {}) =>
  normalizeConfig({
    box_host: '127.0.0.1',
    box_port: up ? up.port : await closedPort(),
    probe_timeout: 1,
    ...extra,
  });

test('the probe sees a listening port and a closed one', async () => {
  const server = await listen();
  try {
    const up = await probe('127.0.0.1', server.port, 1000);
    assert.equal(up.online, true);
    assert.ok(up.latencyMs >= 1);
  } finally {
    await server.close();
  }
  assert.deepEqual(await probe('127.0.0.1', await closedPort(), 1000), {
    online: false,
    latencyMs: null,
  });
});

test('only the box is published until the decoder address is set', () => {
  assert.equal(buildDiscoveredDevices(gladys, normalizeConfig()).length, 1);
  const both = buildDiscoveredDevices(gladys, normalizeConfig({ decoder_host: '192.168.1.20' }));
  assert.equal(both.length, 2);
});

test('Gladys accepts the discovery payload', async () => {
  const fresh = createFakeGladys();
  await fresh.publishDiscoveredDevices(
    buildDiscoveredDevices(fresh, normalizeConfig({ decoder_host: '192.168.1.20' })),
  );
  assert.equal(fresh.fake.discoveredDevices.length, 2);
});

test('every feature carries the columns Gladys needs to create it', () => {
  const devices = buildDiscoveredDevices(gladys, normalizeConfig({ decoder_host: 'x' }));
  for (const feature of devices.flatMap((d) => d.features)) {
    for (const column of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(feature[column], undefined, `${feature.external_id}: ${column}`);
    }
    assert.ok(feature.min <= feature.max);
  }
});

test('external ids are unique and route back to their blueprint', () => {
  const ids = DEVICE_BLUEPRINTS.map((bp) => bp.deviceExternalId(gladys));
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(findBlueprintByDevice(gladys, { external_id: ids[1] }), tvDecoder);
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'nope' }), undefined);
});

test('a poll publishes the online state and the latency', async () => {
  const server = await listen();
  try {
    const fresh = createFakeGladys();
    await internetBox.onPoll(fresh, await configFor(server));
    const states = fresh.fake.states;
    assert.equal(states.find((s) => s.device_feature_external_id.endsWith('online')).state, 1);
    assert.ok(states.find((s) => s.device_feature_external_id.endsWith('latency')).state >= 1);
  } finally {
    await server.close();
  }
});

test('scene triggers fire on a transition only, never at startup', async () => {
  const server = await listen();
  const fresh = createFakeGladys();
  try {
    const up = await configFor(server);
    await internetBox.onPoll(fresh, up);
    assert.equal(fresh.fake.sceneEvents.length, 0, 'the first reading is a baseline');
    await internetBox.onPoll(fresh, up);
    assert.equal(fresh.fake.sceneEvents.length, 0, 'no change, no event');
  } finally {
    await server.close();
  }
  const down = await configFor(null);
  await internetBox.onPoll(fresh, down);
  assert.deepEqual(
    fresh.fake.sceneEvents.map((e) => e.key),
    ['device_offline'],
  );
  assert.equal(fresh.fake.sceneEvents[0].data.device, internetBox.deviceExternalId(fresh));
  assert.equal(fresh.fake.states.at(-1).state, 0);
  const again = await listen();
  try {
    await internetBox.onPoll(fresh, await configFor(again));
  } finally {
    await again.close();
  }
  assert.deepEqual(
    fresh.fake.sceneEvents.map((e) => e.key),
    ['device_offline', 'device_online'],
  );
});

test('an unconfigured decoder is not probed', async () => {
  const fresh = createFakeGladys();
  await tvDecoder.onPoll(fresh, normalizeConfig());
  assert.equal(fresh.fake.states.length, 0);
});

test('checkNow publishes the states but fires no scene event', async () => {
  const fresh = createFakeGladys();
  const results = await checkNow(fresh, await configFor(null));
  assert.equal(results.length, 1);
  assert.equal(results[0].online, false);
  assert.equal(fresh.fake.sceneEvents.length, 0);
  assert.equal(fresh.fake.states.length, 1);
});

test('the poller reads a device at the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const fresh = createFakeGladys();
  const poll = createPoller();
  const cfg = await configFor(null, { poll_frequency: 300 });
  const device = { external_id: internetBox.deviceExternalId(fresh) };
  assert.equal(await poll(fresh, device, cfg), true);
  t.mock.timers.tick(60_000);
  assert.equal(await poll(fresh, device, cfg), false, 'not due yet');
  t.mock.timers.tick(240_000);
  assert.equal(await poll(fresh, device, cfg), true);
  assert.equal(await poll(fresh, { external_id: 'unknown' }, cfg), false);
});
