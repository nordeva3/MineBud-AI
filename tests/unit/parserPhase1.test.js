import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCommand } from '../../src/chat/commandParser.js';
const cases = [
  ['Ek ghar bana do','build'],['Ghar banana hai','build'],
  ['Yahin ruk jao','stay'],['Bas ab ruk jao','stay'],
  ['Kitna iron hai?','inventory_query'],['Mere paas kitne diamonds hain?','inventory_query'],
  ['Apna current task batao','task_status'],['Abhi kya kaam kar rahe ho?','task_status'],
  ['Mere paas aa','come'],['Mere peeche aao','follow'],['Lakdi collect karo','collect'],
  ['Wapas mere paas aao','come'],['bread do','give'],['hello','chat'],
];
test('phase1 parser bugs', () => {
  for (const [input, expected] of cases) assert.equal(parseCommand(input).action, expected, input);
  assert.equal(parseCommand('Mere inventory check karo').action, 'inventory');
});
