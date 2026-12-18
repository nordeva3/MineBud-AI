import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCommand } from '../../src/chat/commandParser.js';
import { dailyQuests } from '../../src/features/quests.js';

test('sare naye feature commands', () => {
  assert.equal(parseCommand('quest batao').action, 'quest');
  assert.equal(parseCommand('report batao').action, 'report');
  assert.equal(parseCommand('backup karo').action, 'backup');
  assert.equal(parseCommand('villager se sauda karo').action, 'trade');
  assert.equal(parseCommand('enchant karo').action, 'enchant');
  assert.equal(parseCommand('potion peeyo').action, 'potion');
  assert.equal(parseCommand('mob farm banao').action, 'mob_farm');
  assert.equal(parseCommand('nether chalo').action, 'nether');
  assert.equal(parseCommand('poori kheti karo').action, 'farm_pro');
  assert.equal(parseCommand('dost add Rahul_123').args.name, 'Rahul_123');
  assert.equal(parseCommand('modern ghar banao').args.style, 'modern');
  assert.equal(parseCommand('crafting table banao').action, 'craft');
  assert.equal(dailyQuests().length, 3);
});
import { kickReasonText } from '../../src/bot/bot.js';
test('kick reason padh sakte hain', () => {
  assert.match(kickReasonText(JSON.stringify({text:'Wrong password',extra:[{text:'!'}]})), /Wrong password!/);
});
