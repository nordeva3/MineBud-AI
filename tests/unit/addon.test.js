import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCommand } from '../../src/chat/commandParser.js';
import { EventBus } from '../../src/core/eventBus.js';
import { awarenessLine, inventoryReport } from '../../src/features/awareness.js';
test('add-on commands + modules', () => {
  assert.equal(parseCommand('aas paas kaun hai').action, 'awareness');
  assert.equal(parseCommand('bag report').action, 'bag_report');
  assert.deepEqual(parseCommand('jao 100 64 -200').args, {x:100,y:64,z:-200});
  assert.equal(parseCommand('mission banao diamond lao').action, 'mission');
  assert.equal(parseCommand('protect karo diamond').action, 'protect_item');
  const bus = new EventBus(); let got = 0; bus.on('x', () => got++); bus.emit('x');
  assert.equal(got, 1); assert.equal(bus.history().length, 1);
  const bot = { username:'Striker_Rin', players:{Prince_Plays:{},Stranger:{}}, entities:{a:{kind:'Hostile mobs'},b:{name:'item'}},
    inventory:{ items:() => [{name:'diamond',count:3},{name:'bread',count:2}], slots:Array(46) } };
  assert.match(awarenessLine(bot, 'Prince_Plays'), /monster 1/);
  assert.match(inventoryReport(bot), /keemti 3/);
});
