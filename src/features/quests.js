/** Daily quest system: ek din, teen mission, progress memory me. */
const POOL = [
  { id:'wood', text:'32 lakdi collect karo', action:'collect' },
  { id:'stone', text:'32 patthar collect karo', action:'collect' },
  { id:'iron', text:'8 loha dhundo', action:'collect' },
  { id:'farm', text:'kheti karo', action:'farm' },
  { id:'fish', text:'machhli pakdo', action:'fish' },
  { id:'hunt', text:'shikar karo', action:'hunt' },
  { id:'torch', text:'torch lagao', action:'torch' },
  { id:'patrol', text:'ghar ka pehra do', action:'patrol' },
];
export function dailyQuests(date = new Date()) {
  const seed = Number(date.toISOString().slice(0,10).replaceAll('-',''));
  return [0,1,2].map(i => POOL[(seed + i*3) % POOL.length]);
}
export function questLine(memory) {
  const done = new Set(memory.get('questDone:' + new Date().toISOString().slice(0,10)) ?? []);
  return 'Aaj ke quest dost: ' + dailyQuests().map(q => `${done.has(q.id)?'✅':'⬜'} ${q.text}`).join(' | ');
}
export function markQuestDone(memory, action) {
  const key = 'questDone:' + new Date().toISOString().slice(0,10);
  const done = new Set(memory.get(key) ?? []);
  for (const q of dailyQuests()) if (q.action === action) done.add(q.id);
  memory.set(key, [...done]);
}
