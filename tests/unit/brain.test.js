import test from 'node:test'; import assert from 'node:assert/strict';
import { planNext, learningStats, scoreGoals, observe } from '../../src/ai/brain.js';
import { Skills } from '../../src/skills/skills.js';
test('brain prioritises survival over exploring', () => {
  const { goal } = planNext({ health: 5, food: 20, inventory: [{ name: 'bread', count: 2 }] });
  assert.equal(goal.action, 'eat');
});
test('brain gathers wood when low', () => {
  const goals = scoreGoals(observe({ health: 20, food: 20, inventory: [{ name: 'iron_pickaxe', count: 1 }, { name: 'bread', count: 1 }] }));
  assert.equal(goals[0].action, 'collect');
});
test('learning stats from task history', () => {
  const stats = learningStats([
    { kind: 'collect', status: 'done' }, { kind: 'collect', status: 'done' }, { kind: 'collect', status: 'failed' },
    { kind: 'pvp', status: 'done' }]);
  assert.equal(stats.collect.successRate, 67);
  assert.equal(stats.pvp.successRate, 100);
});
test('blueprint material estimate', () => {
  const est = Skills.blueprintEstimate('starter');
  assert.ok(est.blocksNeeded > 100);
  assert.ok(Skills.blueprintEstimate('medieval').blocksNeeded > est.blocksNeeded);
});
