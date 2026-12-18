import { test } from 'node:test'; import assert from 'node:assert/strict';
import { ConversationMemory, isTrivialCommand, askProvider, buildBrainPrompt } from '../../src/ai/llmBrain.js';
import { reflexDecision } from '../../src/ai/reflex.js';
test('phase2a brain', async () => {
  const m=new ConversationMemory(2); m.add('owner','hello'); m.add('bot','hi'); m.add('owner','kya kar rahe ho');
  assert.equal(m.turns.length,2); assert.match(m.lines(),/kya kar/);
  assert.ok(isTrivialCommand('mere piche aao')); assert.ok(!isTrivialCommand('aaj kya kar rahe ho?'));
  assert.match(buildBrainPrompt({message:'ab mere paas kya hai?',state:{health:20,food:18,position:{x:1,y:64,z:2}},inventory:'oak_log x5'}),/oak_log x5/);
  const fake=async()=>({ok:true,json:async()=>({choices:[{message:{content:'{"action":"follow","args":{},"reply":"aa raha hoon dost"}'}}]})});
  const r=await askProvider({provider:'groq',apiKey:'x',message:'piche aao',state:{},fetchImpl:fake});
  assert.equal(r.action,'follow');
  assert.equal(reflexDecision({hostileDistance:2}).action,'defend');
  assert.equal(reflexDecision({health:20,food:20,hostileDistance:30}),null);
});
import { worldSnapshot, parseBatchPlan } from '../../src/ai/llmBrain.js';
test('snapshot + batch plan + flee reflex', () => {
  assert.match(worldSnapshot(null,'Prince_Plays'),/spawn nahi/);
  assert.equal(parseBatchPlan('{"steps":[{"action":"collect"},{"action":"build"}]}').length,2);
  assert.equal(reflexDecision({hostileDistance:6}).action,'flee');
});
import { humanIdleAction } from '../../src/ai/humanlike.js';
test('human idle',()=>{assert.equal(humanIdleAction(()=>0.1),'look_owner');assert.equal(humanIdleAction(()=>0.5),'wander');});
