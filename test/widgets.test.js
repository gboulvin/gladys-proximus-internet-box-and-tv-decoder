import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, internetBox } from '../src/devices/index.js';
import { resetStatus } from '../src/devices/target.js';
import { PROXIMUS_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { closedPort } from './helpers.js';

const gladys = createFakeGladys();
const widget = WIDGETS[PROXIMUS_STATUS_WIDGET];
const config = normalizeConfig({ decoder_host: '192.168.1.20' });
const getContent = (cfg = config) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config: cfg });

test.beforeEach(() => resetStatus());

test('the content is rendered exactly as sent', async () => {
  assert.deepEqual(validateWidgetContent(await getContent()), []);
});

test('the status is unknown before the first reading, then follows it', async () => {
  const status = (content) => content.components.find((c) => c.type === 'status').items;
  assert.equal(status(await getContent())[0].color, 'neutral');
  await internetBox.publish(gladys, { online: true, latencyMs: 4 });
  assert.equal(status(await getContent())[0].color, 'success');
  await internetBox.publish(gladys, { online: false, latencyMs: null });
  assert.equal(status(await getContent())[0].color, 'danger');
});

test('the decoder only appears once configured', async () => {
  const items = (await getContent(normalizeConfig())).components.find(
    (c) => c.type === 'status',
  ).items;
  assert.equal(items.length, 1);
});

test('the live tiles reference features the integration publishes', async () => {
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent()).components.filter((c) => c.device_feature);
  assert.equal(tiles.length, 2);
  for (const tile of tiles) assert.ok(featureIds.has(tile.device_feature));
});

test('the check button is handled and answers a short multi-language toast', async () => {
  const button = (await getContent()).components.find((c) => c.type === 'button');
  const cfg = normalizeConfig({
    box_host: '127.0.0.1',
    box_port: await closedPort(),
    probe_timeout: 1,
  });
  const message = await widget.action(gladys, {
    actionKey: button.action.key,
    params: {},
    settings: {},
    config: cfg,
  });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.ok(message[lang] && message[lang].length <= 200);
  }
});

test('an unknown widget action fails, so the user sees the error', async () => {
  await assert.rejects(
    widget.action(gladys, { actionKey: 'unknown', params: {}, settings: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
