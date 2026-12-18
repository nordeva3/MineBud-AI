import test from 'node:test'; import assert from 'node:assert/strict';
import { validateConfig, serverProfileKey } from '../../src/config/validateConfig.js';
import { redact, createLogger } from '../../src/core/logger.js';
test('config validation', () => {
  assert.equal(validateConfig({ bot: { username: 'Striker_Rin', auth: 'offline' }, server: { host: 'x', port: 25592, version: '1.21.1' }, owner: { usernames: ['Prince_Plays'] } }).ok, true);
  assert.equal(validateConfig({ bot: { username: 'x!' }, server: {} }).ok, false);
  assert.ok(validateConfig({ bot: { username: 'Good_Name' }, server: { host: 'x', version: '1.20' }, owner: { usernames: [] } }).warnings.length >= 2);
});
test('server profile key + log redaction', () => {
  assert.equal(serverProfileKey('MC.Example.fun', 25592), 'mc.example.fun:25592');
  assert.equal(redact('password=abc123 ok'), 'password=[hidden] ok');
  const lines = []; createLogger(l => lines.push(l)).info('token=xyz');
  assert.ok(!lines[0].includes('xyz'));
});
