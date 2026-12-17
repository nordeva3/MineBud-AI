import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAction, isOwner } from '../../src/safety/actionGate.js';
import { loadConfig, validateConfig } from '../../src/config/loadConfig.js';

const cfg = loadConfig();
test('default config is valid and pinned to 1.21.1', () => {
  assert.deepEqual(validateConfig(cfg), []);
  assert.equal(cfg.bot.version, '1.21.1');
});
test('known allowed action passes', () => {
  assert.equal(validateAction({ action: 'follow', args: {} }, cfg).ok, true);
});
test('unknown / code-like action is rejected', () => {
  assert.equal(validateAction({ action: 'eval', args: {} }, cfg).ok, false);
  assert.equal(validateAction({ action: 'run_shell', args: {} }, cfg).ok, false);
});
test('collect bounds enforced', () => {
  assert.equal(validateAction({ action: 'collect', args: { count: 9999, item: 'oak_log' } }, cfg).ok, false);
  assert.equal(validateAction({ action: 'collect', args: { count: 32, item: 'oak_log' } }, cfg).ok, true);
});
test('emergency stop blocks everything except stop', () => {
  const c2 = structuredClone(cfg); c2.safety.emergencyStop = true;
  assert.equal(validateAction({ action: 'follow', args: {} }, c2).ok, false);
  assert.equal(validateAction({ action: 'stop', args: {} }, c2).ok, true);
});
test('owner check fails closed when no owner configured', () => {
  assert.equal(isOwner('Anyone', cfg), false);
  const c2 = structuredClone(cfg); c2.owner.usernames = ['OwnerName'];
  assert.equal(isOwner('OwnerName', c2), true);
  assert.equal(isOwner('Stranger', c2), false);
});
