import test from 'node:test'; import assert from 'node:assert/strict';
import { isOwner } from '../../src/safety/actionGate.js';
const cfg = { owner: { usernames: ['Prince_Plays'] } };
test('sirf owner ki request accept hogi', () => {
  assert.equal(isOwner('Prince_Plays', cfg), true);
  assert.equal(isOwner('prince_plays', cfg), false); // exact naam hi chalega
  assert.equal(isOwner('Prince_Playss', cfg), false);
  assert.equal(isOwner('Striker_Rin', cfg), false);
  assert.equal(isOwner('koi_bhi', cfg), false);
  assert.equal(isOwner('', cfg), false);
  assert.equal(isOwner(undefined, cfg), false);
});
test('owner set na ho to kisi ki nahi chalegi (fail closed)', () => {
  assert.equal(isOwner('Prince_Plays', { owner: { usernames: [] } }), false);
  assert.equal(isOwner('Prince_Plays', {}), false);
});
