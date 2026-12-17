import test from 'node:test'; import assert from 'node:assert/strict';
import { shouldMlg, shouldBlock, shouldRetreat, nextCraftGoal, bestGearTier, comboStrafeDirection } from '../../src/skills/advancedLogic.js';
import { parseCommand } from '../../src/chat/commandParser.js';
test('MLG decision', () => {
  assert.equal(shouldMlg({ velocityY: -1.2, heightAboveGround: 8, hasWaterBucket: true }), true);
  assert.equal(shouldMlg({ velocityY: -0.2, heightAboveGround: 8, hasWaterBucket: true }), false);
  assert.equal(shouldMlg({ velocityY: -1.2, heightAboveGround: 8, hasWaterBucket: false }), false);
});
test('block and retreat decisions', () => {
  assert.equal(shouldBlock({ nearestHostileDist: 2, hasShield: true, health: 10 }), true);
  assert.equal(shouldRetreat({ health: 5, food: 20, hostileCount: 1 }), true);
  assert.equal(shouldRetreat({ health: 20, food: 20, hostileCount: 1 }), false);
});
test('gear progression', () => {
  assert.equal(bestGearTier(['iron_sword', 'wooden_pickaxe']), 'iron');
  assert.equal(nextCraftGoal({ oak_log: 4, oak_planks: 8 }).item, 'wooden_pickaxe');
  assert.equal(nextCraftGoal({ wooden_pickaxe: 1, cobblestone: 10 }).item, 'stone_pickaxe');
  assert.equal(nextCraftGoal({ stone_pickaxe: 1, iron_ingot: 5 }).item, 'iron_pickaxe');
});
test('combo strafe alternates', () => {
  assert.notEqual(comboStrafeDirection(0), comboStrafeDirection(2));
});
test('advanced commands parse', () => {
  assert.equal(parseCommand('combo pvp karo').action, 'combo_pvp');
  assert.equal(parseCommand('diamond dhundo').action, 'strip_mine');
  assert.equal(parseCommand('gear banao').action, 'auto_gear');
  assert.equal(parseCommand('chest me rakho').action, 'deposit');
  assert.equal(parseCommand('bridge banao').action, 'bridge');
  assert.equal(parseCommand('advance mode on karo').action, 'advance');
});
