/** Phase 2A LLM-first brain: context history, provider adapters, routing.
 * LLM sirf structured tool-call propose karta hai; safety gate final hai. */
import { parseModelAction } from './localLlm.js';
export class ConversationMemory {
  constructor(max=20){this.max=max;this.turns=[];}
  add(role,text){this.turns.push({role,text:String(text).slice(0,300)});this.turns=this.turns.slice(-this.max);}
  lines(){return this.turns.map(t=>`${t.role}: ${t.text}`).join('\n');}
}
export function isTrivialCommand(text){
  return /^(stop|ruk jao|yahin ruk jao|mere piche aao|follow|hello|hi)$/i.test(String(text).trim());
}
export function buildBrainPrompt({message,state,history,inventory}){
  return ['Tum Prince_Rin ho, Prince_Plays ke Minecraft teammate dost. Hinglish/Hindi/English samjho.',
  'Sirf JSON do: {"action":"chat|follow|come|stay|stop|collect|build|status|inventory|give|defend|eat|sleep|explore","args":{},"reply":"natural chhota Hinglish jawab"}',
  'Baat-cheet/sawaal ho to action=chat aur asal state/inventory se jawab do. Command ho to sahi action chuno.',
  'Kabhi jhooth mat bolo ki kaam ho gaya. Code mat likho.',
  `State: health ${state?.health}/20 khana ${state?.food}/20 jagah ${JSON.stringify(state?.position)} kaam ${state?.currentTask??'koi nahi'}`,
  `Inventory: ${inventory||'khali'}`,
  history?`Pichli baatein:\n${history}`:'',
  `Owner: ${message}`].filter(Boolean).join('\n');
}
export async function askProvider({provider,apiKey,model,message,state,history,inventory,fetchImpl=fetch,timeoutMs=20000}){
  if(!apiKey && provider!=='local') return null;
  const prompt=buildBrainPrompt({message,state,history,inventory});
  try{
    if(provider==='gemini'){
      const res=await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${model||'gemini-flash-latest'}:generateContent`,{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':apiKey},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:0.5,maxOutputTokens:300}}),signal:AbortSignal.timeout(timeoutMs)});
      if(!res.ok)return null; const d=await res.json();
      return parseModelAction(d?.candidates?.[0]?.content?.parts?.map(p=>p.text).join('')??'');
    }
    const url=provider==='groq'?'https://api.groq.com/openai/v1/chat/completions':'http://127.0.0.1:11434/v1/chat/completions';
    const res=await fetchImpl(url,{method:'POST',headers:{'content-type':'application/json',...(apiKey?{authorization:`Bearer ${apiKey}`}:{})},body:JSON.stringify({model:model||(provider==='groq'?'llama-3.3-70b-versatile':'llama3.2'),messages:[{role:'user',content:prompt}],temperature:0.5,max_tokens:300}),signal:AbortSignal.timeout(timeoutMs)});
    if(!res.ok)return null; const d=await res.json();
    return parseModelAction(d?.choices?.[0]?.message?.content??'');
  }catch{return null;}
}
export function providerFromEnv(env=process.env){
  if(env.GEMINI_API_KEY)return{provider:'gemini',apiKey:env.GEMINI_API_KEY,model:env.GEMINI_MODEL};
  if(env.GROQ_API_KEY)return{provider:'groq',apiKey:env.GROQ_API_KEY,model:env.GROQ_MODEL};
  return{provider:'local',apiKey:null,model:env.LOCAL_MODEL};
}
export function worldSnapshot(bot, ownerName){
  if(!bot?.entity) return 'bot abhi spawn nahi hua';
  const p=bot.entity.position, inv=bot.inventory.items().slice(0,12).map(i=>`${i.name}x${i.count}`).join(',');
  const near=Object.values(bot.entities??{}).filter(e=>e.position&&e!==bot.entity&&p.distanceTo(e.position)<24)
    .slice(0,8).map(e=>`${e.username??e.name}@${Math.round(p.distanceTo(e.position))}m`).join(',');
  return `pos ${Math.round(p.x)},${Math.round(p.y)},${Math.round(p.z)} hp ${bot.health} food ${bot.food} time ${bot.time?.timeOfDay??'?'} inv [${inv}] paas [${near}] owner ${ownerName}`;
}
export function parseBatchPlan(text){
  try{ const j=JSON.parse(String(text).match(/\{[\s\S]*\}/)?.[0]??''); if(Array.isArray(j.steps)) return j.steps.filter(s=>s&&typeof s.action==='string').slice(0,6); }catch{}
  const one=parseModelAction(text); return one?[one]:[];
}
