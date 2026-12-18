import test from 'node:test'; import assert from 'node:assert/strict';
import { detectTeleportRequest, teleportCommand } from '../../src/multiplayer/teleport.js';
import { parseCommand } from '../../src/chat/commandParser.js';
const owners = ['Prince_Plays'];
test('owner ki teleport request accept', () => {
  assert.equal(detectTeleportRequest('Prince_Plays has requested to teleport to you. Type /tpaccept', owners).accept, true);
  assert.equal(detectTeleportRequest('Prince_Plays wants to teleport to you', owners).accept, true);
  assert.equal(detectTeleportRequest('TPA request from Prince_Plays. Type /tpaccept to accept', owners).accept, true);
});
test('kisi aur ki teleport request reject/ignore', () => {
  assert.equal(detectTeleportRequest('RandomPlayer has requested to teleport to you. Type /tpaccept', owners).accept, false);
  assert.equal(detectTeleportRequest('Prince_Playss has requested to teleport to you', owners).accept, false);
  assert.equal(detectTeleportRequest('hello dost kaise ho', owners), null);
});
test('teleport command parse + tpa', () => {
  assert.equal(parseCommand('teleport karo').action, 'teleport');
  assert.equal(teleportCommand('Prince_Plays'), '/tpa Prince_Plays');
  assert.equal(parseCommand('tpa accept karo').args.accept, true);
});
