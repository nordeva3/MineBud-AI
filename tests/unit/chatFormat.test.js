import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractChat } from '../../src/chat/chatFormat.js';
import { isOwner } from '../../src/safety/actionGate.js';

const cfg = { owner: { usernames: ['Prince_Plays'] } };

test('custom SMP format se owner chat niklta hai', () => {
  assert.deepEqual(extractChat('[VIP] Prince_Plays » kha ho'), { username: 'Prince_Plays', message: 'kha ho' });
  assert.deepEqual(extractChat('[Owner] [Admin] Prince_Plays: mere peeche aao'), { username: 'Prince_Plays', message: 'mere peeche aao' });
  assert.deepEqual(extractChat('Prince_Plays » teleport karo'), { username: 'Prince_Plays', message: 'teleport karo' });
  assert.deepEqual(extractChat('<Prince_Plays> ruk jao'), { username: 'Prince_Plays', message: 'ruk jao' });
  // SuperCraft real format (screenshot 2026-12-18): no separator
  assert.deepEqual(extractChat('[Newbie] Prince_Plays   hello'), { username: 'Prince_Plays', message: 'hello' });
  assert.deepEqual(extractChat('[Newbie] Prince_Plays kha ho'), { username: 'Prince_Plays', message: 'kha ho' });
});

test('whisper formats', () => {
  assert.deepEqual(extractChat('Prince_Plays whispers to you: kha ho'), { username: 'Prince_Plays', message: 'kha ho' });
  assert.deepEqual(extractChat('[Prince_Plays -> me] ghar banao'), { username: 'Prince_Plays', message: 'ghar banao' });
});

test('system lines chat nahi banti', () => {
  assert.equal(extractChat('Prince_Plays joined the game'), null);
  assert.equal(extractChat('Prince_Plays has requested to teleport to you. Type /tpaccept'), null);
  assert.equal(extractChat('Please login with /login <password>'), null);
  assert.equal(extractChat(''), null);
});

test('stranger ki line nikle bhi to owner check rokta hai', () => {
  const parsed = extractChat('[VIP] RandomPlayer » mere peeche aao');
  assert.equal(parsed.username, 'RandomPlayer');
  assert.equal(isOwner(parsed.username, cfg), false);
  const fake = extractChat('[VIP] Prince_Playss » kha ho');
  assert.equal(isOwner(fake.username, cfg), false);
});
