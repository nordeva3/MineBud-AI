import test from 'node:test'; import assert from 'node:assert/strict';
import { categorizeLoot, durabilityWarnings, worldAwareness, deathRecoveryPlan } from '../../src/skills/expansionLogic.js';
import { Scheduler, ProjectManager, PluginRegistry, simulateGoal, compareVersions } from '../../src/planner/scheduler.js';
import { Memory } from '../../src/memory/memory.js';
import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { parseCommand } from '../../src/chat/commandParser.js';
test('loot categories + durability warning', () => {
  const cats = categorizeLoot([{ name: 'bread' }, { name: 'iron_sword' }, { name: 'diamond' }, { name: 'oak_log' }]);
  assert.equal(cats.food.length, 1); assert.equal(cats.valuables.length, 1);
  assert.equal(durabilityWarnings([{ name: 'iron_pickaxe', maxDurability: 250, durabilityUsed: 230 }]).length, 1);
});
test('world awareness', () => {
  assert.equal(worldAwareness({ timeOfDay: 14000 }).phase, 'raat');
  assert.equal(worldAwareness({ timeOfDay: 6000, isRaining: true }).weather, 'baarish');
});
test('death recovery plan', () => {
  const plan = deathRecoveryPlan({ x: 10, y: 64, z: -5 }, null);
  assert.ok(plan.steps.some(s => s.includes('10')));
});
test('scheduler priority + duplicate rokna', () => {
  const sch = new Scheduler();
  sch.add({ action: 'explore', priority: 10 }); sch.add({ action: 'eat', priority: 90 });
  assert.equal(sch.add({ action: 'eat', priority: 90 }), false);
  assert.equal(sch.next().action, 'eat');
});
test('project manager progress', () => {
  const m = new Memory(join(mkdtempSync(join(tmpdir(), 'mb-')), 't.db'));
  const pm = new ProjectManager(m);
  pm.create('ghar', ['lakdi', 'diwarein', 'chhat']);
  pm.completeSubtask('ghar', 'lakdi');
  assert.equal(pm.progress('ghar').percent, 33);
  m.close();
});
test('plugin registry untrusted reject', () => {
  const reg = new PluginRegistry();
  assert.throws(() => reg.register({ name: 'x', version: '1', description: 'd', supportedVersions: ['1.21.1'] }));
  reg.register({ name: 'fishing', version: '1', description: 'd', supportedVersions: ['1.21.1'], trusted: true });
  assert.equal(reg.list()[0].enabled, true);
});
test('simulation labelled, version compare', () => {
  assert.equal(simulateGoal({ inventory: [] }, 'build').feasible, false);
  assert.equal(simulateGoal({ inventory: [] }, 'build').simulated, true);
  assert.ok(compareVersions('0.8.0', '0.7.0') > 0);
});
test('expansion commands parse', () => {
  assert.equal(parseCommand('machhli pakdo').action, 'fish');
  assert.equal(parseCommand('shikar karo').action, 'hunt');
  assert.equal(parseCommand('beej bo do').action, 'plant');
});
