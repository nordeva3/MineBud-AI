import test from 'node:test'; import assert from 'node:assert/strict';
import { permissionLevel, canDo, isProtected, BlockChangeBudget, explainDecision, ChatRateLimiter, resourceReport, detectStuck, PERFORMANCE_MODES } from '../../src/safety/permissions.js';
const cfg = { owner: { usernames: ['Prince_Plays'] }, trusted: { usernames: ['Dost123'] } };
test('permission levels', () => {
  assert.equal(permissionLevel('Prince_Plays', cfg), 'owner');
  assert.equal(permissionLevel('Dost123', cfg), 'trusted');
  assert.equal(permissionLevel('Random', cfg), 'unknown');
  assert.equal(canDo('Prince_Plays', 'strip_mine', cfg).allowed, true);
  assert.equal(canDo('Dost123', 'follow', cfg).allowed, true);
  assert.equal(canDo('Dost123', 'strip_mine', cfg).allowed, false);
  assert.equal(canDo('Random', 'follow', cfg).allowed, false);
});
test('protected area + block budget', () => {
  assert.equal(isProtected({ x: 5, y: 64, z: 5 }, [{ x: 0, y: 64, z: 0, radius: 16 }]), true);
  assert.equal(isProtected({ x: 100, y: 64, z: 100 }, [{ x: 0, y: 64, z: 0, radius: 16 }]), false);
  const b = new BlockChangeBudget(3);
  assert.equal(b.tryUse(2), true); assert.equal(b.tryUse(2), false);
});
test('explain + rate limit + resources + stuck', () => {
  assert.equal(explainDecision({ action: 'eat', why: 'health kam', score: 100 }, { health: 5, food: 10, hostileNear: 0 }).confidence, 'high');
  const rl = new ChatRateLimiter({ maxPerMinute: 2 });
  assert.equal(rl.allow(0, 12), true); assert.equal(rl.allow(1000, 12), true); assert.equal(rl.allow(2000, 12), false);
  assert.ok(resourceReport([{ name: 'bread', count: 1 }]).shortages.length >= 1);
  assert.equal(detectStuck([{ x: 0, z: 0 }, { x: 0.1, z: 0 }, { x: 0.1, z: 0.1 }]), true);
  assert.ok(PERFORMANCE_MODES.low.autonomyMs > PERFORMANCE_MODES.performance.autonomyMs);
});
