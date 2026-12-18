import test from 'node:test'; import assert from 'node:assert/strict';
import { redstonePlan, assignRoles } from '../../src/skills/redstone.js';
test('redstone plan materials + missing', () => {
  const plan = redstonePlan('auto_door', [{ name: 'piston', count: 4 }]);
  assert.equal(plan.ok, true);
  assert.ok(plan.missing.some(m => m.name === 'redstone'));
  assert.equal(redstonePlan('nope').ok, false);
});
test('multi-agent role assignment', () => {
  const out = assignRoles([{ name: 'A', role: 'miner' }, { name: 'B', role: 'builder' }], ['mine', 'build', 'farm']);
  assert.equal(out.length, 3);
  assert.equal(out[0].agent.name, 'A');
});
