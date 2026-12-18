import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCommand } from '../../src/chat/commandParser.js';
test('chat synonyms + progress + pause', () => {
  assert.equal(parseCommand('Mere paas aa').action, 'come');
  assert.equal(parseCommand('Idhar aa').action, 'come');
  assert.equal(parseCommand('Come near me').action, 'come');
  assert.equal(parseCommand('Wood la').args.item, 'oak_log');
  assert.equal(parseCommand('Get me some wood').action, 'collect');
  assert.equal(parseCommand('Kya kar raha hai?').action, 'progress');
  assert.equal(parseCommand('Ruk ja').action, 'pause');
  assert.equal(parseCommand('phir shuru karo').action, 'resume');
  assert.equal(parseCommand('keep some distance').args.distance, 5);
});
