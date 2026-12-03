import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig keeps user values and trims addresses', () => {
  const config = normalizeConfig({ box_host: ' 10.0.0.1 ', decoder_host: ' 10.0.0.9 ' });
  assert.equal(config.box_host, '10.0.0.1');
  assert.equal(config.decoder_host, '10.0.0.9');
});

test('normalizeConfig coerces numeric strings coming from a form', () => {
  const config = normalizeConfig({ box_port: '8080', poll_frequency: '600', probe_timeout: '5' });
  assert.equal(config.box_port, 8080);
  assert.equal(config.poll_frequency, 600);
  assert.equal(config.probe_timeout, 5);
});

test('normalizeConfig falls back to the defaults for invalid numbers', () => {
  const config = normalizeConfig({ box_port: 'abc', decoder_port: 70000, probe_timeout: -1 });
  assert.equal(config.box_port, DEFAULT_CONFIG.box_port);
  assert.equal(config.decoder_port, DEFAULT_CONFIG.decoder_port);
  assert.equal(config.probe_timeout, DEFAULT_CONFIG.probe_timeout);
});

test('an empty box address falls back to the default one', () => {
  assert.equal(normalizeConfig({ box_host: '  ' }).box_host, DEFAULT_CONFIG.box_host);
});
