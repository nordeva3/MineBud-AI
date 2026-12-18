import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCommand } from '../../src/chat/commandParser.js';
import { recipeLine } from '../../src/features/knowledge.js';
test('v3 commands', () => {
  assert.equal(parseCommand('diamond pickaxe recipe batao').action, 'recipe');
  assert.match(recipeLine('diamond_pickaxe'), /3 diamond/);
  assert.match(recipeLine('unknown_thing'), /nahi hai/);
  assert.equal(parseCommand('goal banao diamond armor').action, 'add_goal');
  assert.equal(parseCommand('workflow banao subah: hello, kha ho').args.steps.length, 2);
  assert.equal(parseCommand('workflow chalao subah').action, 'run_workflow');
  assert.equal(parseCommand('analytics').action, 'analytics');
  assert.equal(parseCommand('version batao').action, 'version');
});
