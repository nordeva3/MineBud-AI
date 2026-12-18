import { test } from 'node:test';
import assert from 'node:assert/strict';
import { backoffMs, classifyDisconnect } from '../../src/connection/connectionEngine.js';
test('phase2 connection engine', () => {
  assert.equal(backoffMs(1), 2000); assert.equal(backoffMs(3), 8000); assert.equal(backoffMs(99), 30000);
  assert.equal(classifyDisconnect('Wrong password!').permanent, true);
  assert.equal(classifyDisconnect('Server is full').kind, 'server-full');
  assert.equal(classifyDisconnect('Outdated client').kind, 'version-mismatch');
  assert.equal(classifyDisconnect('getaddrinfo ENOTFOUND').kind, 'unavailable');
});
