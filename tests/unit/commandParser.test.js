import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCommand } from '../../src/chat/commandParser.js';

test('english commands', () => {
  assert.equal(parseCommand('Follow me').action, 'follow');
  assert.equal(parseCommand('Come here.').action, 'come');
  assert.equal(parseCommand('Stop').action, 'stop');
  assert.equal(parseCommand('Go home').action, 'go_home');
  assert.equal(parseCommand('What are you doing?').action, 'status');
});
test('hinglish commands', () => {
  assert.equal(parseCommand('mere peeche aao').action, 'follow');
  assert.equal(parseCommand('mere piche aao').action, 'follow');
  assert.equal(parseCommand('idhar aao').action, 'come');
  assert.equal(parseCommand('ruk jao').action, 'stop');
  assert.equal(parseCommand('ghar chalo').action, 'go_home');
  assert.equal(parseCommand('ye jagah yaad kar lo').action, 'remember_place');
  assert.equal(parseCommand('kha ho').action, 'status');
  assert.equal(parseCommand('kahan ho tum').action, 'status');
});
test('collect with count and item', () => {
  const r = parseCommand('Collect 32 oak logs');
  assert.equal(r.action, 'collect'); assert.equal(r.args.count, 32); assert.equal(r.args.item, 'oak_logs');
  const h = parseCommand('32 oak logs lao');
  assert.equal(h.action, 'collect'); assert.equal(h.args.count, 32);
});
test('unknown text is chat, never a guessed action', () => {
  assert.equal(parseCommand('aaj mausam accha hai').action, 'chat');
});
