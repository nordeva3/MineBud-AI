import test from 'node:test'; import assert from 'node:assert/strict';
import { autonomousGoal, Planner } from '../../src/planner/planner.js';
import { parseModelAction, askLocalModel } from '../../src/ai/localLlm.js';
import { say, statusLine } from '../../src/ai/personality.js';
test('autonomous goals are survival-first', () => {
  assert.equal(autonomousGoal({ health: 4, food: 20 }).action, 'eat');
  assert.equal(autonomousGoal({ health: 20, food: 3, hasFood: true }).action, 'eat');
  assert.equal(autonomousGoal({ health: 20, food: 20 }), null);
});
test('planner queue', () => { const p = new Planner(); p.enqueue({action:'follow'}); assert.equal(p.next().action,'follow'); });
test('model action parsing rejects garbage', () => {
  assert.equal(parseModelAction('hello no json'), null);
  assert.deepEqual(parseModelAction('{"action":"collect","args":{"count":8,"item":"oak_log"}}').action, 'collect');
});
test('no model configured -> null, deterministic continues', async () => {
  assert.equal(await askLocalModel({ endpoint: '', model: '', message: 'hi', state: {} }), null);
});
test('personality lines exist and status is honest', () => {
  assert.ok(say('follow').length > 3);
  assert.match(statusLine({ health: 20, food: 18, position: {x:1,y:64,z:2}, currentTask: 'free' }), /Health 20/);
});
