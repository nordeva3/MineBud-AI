import { test } from 'node:test'; import assert from 'node:assert/strict';
import { parseCommand } from '../../src/chat/commandParser.js';
import { fallbackReply } from '../../src/ai/personality.js';
test('live gameplay bugs', () => {
  assert.equal(parseCommand('saman do').action,'inventory');
  assert.equal(parseCommand('ghar banao').action,'build');
  assert.equal(parseCommand('ghar bnao').action,'build');
  assert.equal(parseCommand('lakdi do').action,'give');
  assert.equal(parseCommand('lakdi lao').action,'collect');
  assert.match(fallbackReply('hai to sahi'),/sahi bola/);
  assert.notEqual(fallbackReply('kuch aur'), fallbackReply('kuch aur 2'));
});
