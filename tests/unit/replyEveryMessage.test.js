import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCommand } from '../../src/chat/commandParser.js';
import { fallbackReply } from '../../src/ai/personality.js';

test('hindi commands', () => {
  assert.deepEqual(parseCommand('10 lakdi lao').args, { count: 10, item: 'oak_log' });
  assert.equal(parseCommand('loha chahiye').args.item, 'iron_ore');
  assert.equal(parseCommand('jump karo').action, 'jump');
  assert.equal(parseCommand('dance karo').action, 'dance');
  assert.equal(parseCommand('inventory batao').action, 'inventory');
  assert.equal(parseCommand('bread do').action, 'give');
  assert.equal(parseCommand('beej bo do').action, 'plant');
  assert.equal(parseCommand('help').action, 'help');
});
test('har message ka jawab', () => {
  for (const m of ['hello','kuch bhi','aaj mood off hai','tum best ho','kyu?']) {
    assert.ok(fallbackReply(m).length > 5, m);
  }
});
