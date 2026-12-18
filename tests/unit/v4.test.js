import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCommand } from '../../src/chat/commandParser.js';
test('v4 commands', () => {
  assert.equal(parseCommand('mode builder').args.mode, 'builder');
  assert.equal(parseCommand('alias banao ghar = ghar jao').args.name, 'ghar');
  assert.equal(parseCommand('preview ghar banao').action, 'preview');
  assert.equal(parseCommand('routine batao').action, 'routine');
  assert.equal(parseCommand('khatra check').action, 'hazard');
});
