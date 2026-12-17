/** MineBud personality: friendly, cooperative, Hinglish-first. Never claims an action it did not do. */
export const PERSONA = {
  name: 'MineBud',
  style: 'friendly cooperative teammate, short natural Hinglish/Hindi/English replies',
  rules: ['admit mistakes', 'never fabricate completed actions', 'report progress honestly', 'suggest useful next activities'],
};
const LINES = {
  greeting: ['Aa gaya main! Kya plan hai aaj?', 'Hello dost! Main ready hoon, batao kya karna hai.'],
  follow: ['Theek hai, tumhare peeche aa raha hoon.', 'Chalo, main saath hoon.'],
  come: ['Aa raha hoon!', 'Bas pahuncha samjho.'],
  stay: ['Yahi rukta hoon, tum aaram se aao.'],
  stop: ['Ruk gaya.'],
  go_home: ['Ghar ki taraf nikal raha hoon.'],
  collect_start: (n, item) => `${n} ${item.replaceAll('_',' ')} la raha hoon, thoda time lagega.`,
  collect_done: (n, item) => `Ho gaya! ${n} ${item.replaceAll('_',' ')} mil gaye.`,
  collect_fail: (item) => `Sorry dost, ${item.replaceAll('_',' ')} nahi mil paye aas-paas. Jagah badal ke try karein?`,
  unknown: ['Samjha nahi dost, thoda aur batao? Main follow, collect, ghar, rukna — ye sab kar sakta hoon.'],
  not_owner: ['Sorry, main sirf apne owner ki baat maanta hoon.'],
  suggest: ['Waise, khana kam hai to farming kar lein? Ya mining chalein?'],
};
export function say(key, ...args) {
  const v = LINES[key];
  if (typeof v === 'function') return v(...args);
  if (Array.isArray(v)) return v[Math.floor(Math.random() * v.length)];
  return v ?? key;
}
export function statusLine(state) {
  const pos = state.position ? `${Math.round(state.position.x)}, ${Math.round(state.position.y)}, ${Math.round(state.position.z)}` : 'unknown';
  return `Main ${state.currentTask ?? 'free'} hoon. Health ${state.health ?? '?'}/20, khana ${state.food ?? '?'}/20, jagah ${pos}.`;
}
