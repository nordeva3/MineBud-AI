import test from 'node:test'; import assert from 'node:assert/strict';
import { parseCommand } from '../../src/chat/commandParser.js';
import { smallTalk } from '../../src/ai/personality.js';
import { validateAction } from '../../src/safety/actionGate.js';
import { loadConfig } from '../../src/config/loadConfig.js';
test('real-player commands parse', () => {
  assert.equal(parseCommand('ghar banao').action, 'build');
  assert.equal(parseCommand('pvp karo').action, 'pvp');
  assert.equal(parseCommand('usko maro').action, 'pvp');
  assert.equal(parseCommand('bachao mujhe').action, 'defend');
  assert.equal(parseCommand('kheti karo').action, 'farm');
  assert.equal(parseCommand('khana khao').action, 'eat');
});
test('small talk reacts naturally', () => {
  assert.match(smallTalk('hello dost'), /Hello/);
  assert.match(smallTalk('kaise ho'), /badhiya/);
  assert.match(smallTalk('thanks yaar'), /team/);
  assert.equal(smallTalk('random bakwaas xyz'), null);
});
test('pvp allowed by safety gate, owner never target in skill design', () => {
  const cfg = loadConfig();
  assert.equal(validateAction({ action: 'pvp', args: {} }, cfg).ok, true);
});
