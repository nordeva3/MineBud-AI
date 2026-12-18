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
  return `Main yahan hoon dost. Health ${state.health ?? '?'}/20, khana ${state.food ?? '?'}/20, jagah ${pos}.`;
}

/** Natural small-talk replies so MineBud reacts like a teammate, not a menu. */
export function smallTalk(text) {
  const t = String(text).toLowerCase();
  if (/\b(hi|hello|hey|namaste|ram ram)\b/.test(t)) return 'Hello dost! Kya plan hai, mining ya ghar banana?';
  if (/(kaise ho|kaisa hai|how are you)/.test(t)) return 'Main badhiya hoon dost, full ready. Tum batao, aaj kya karna hai?';
  if (/(thanks|thank you|shukriya|dhanyavad)/.test(t)) return 'Arre koi baat nahi dost, hum team hain!';
  if (/(good|badhiya|mast|nice|super)/.test(t)) return 'Hehe, shukriya dost! Ab aage kya karein?';
  if (/(chalo|lets go|let's go|aao)/.test(t)) return 'Chalo chalo, main peeche hoon!';
  if (/(bye|alvida|ja raha)/.test(t)) return 'Theek hai dost, main yahi rukta hoon. Jaldi aana!';
  if (/(dar lag|darr|scared)/.test(t)) return 'Daro mat dost, main saath hoon. Kuch aaya to pehle mujhse ladega.';
  if (/(minebud|striker)/.test(t)) return 'Haan dost, bolo! Main sun raha hoon.';
  if (/(kya kar|kya chal|plan)/.test(t)) return 'Bas tumhara wait kar raha tha dost. Mining chalein, ghar banayein, ya follow karu?';
  if (/(bore|boring|maza nahi)/.test(t)) return 'Chalo kuch mazedaar karte hain — explore chalein ya shikar? Tum bas bolo.';
  if (/(paise|paisa|ameer|diamond)/.test(t)) return 'Diamond chahiye to bolo "diamond dhundo", main mining shuru kar dunga dost.';
  if (/(dushman|monster|zombie|creeper)/.test(t)) return 'Daro mat, main saath hoon. Bolo "bachao" to main ladne aa jaunga.';
  if (/\?$/.test(t.trim())) return 'Achha sawaal hai dost. Main abhi seekh raha hoon — kaam bolo to turant karta hoon, jaise follow, collect, ghar banao.';
  return null;
}
export const REACTIONS = {
  hurt: 'Arey! Koi maar raha hai mujhe!',
  lowHealth: 'Health kam ho gayi dost, khana kha raha hoon!',
  death: 'Main mar gaya dost... respawn ho raha hoon, wapas aata hoon!',
  ownerJoined: 'Aa gaye dost! Main kab se wait kar raha tha.',
  night: 'Raat ho gayi hai dost, sambhal ke — monsters aayenge.',
};

/** Har owner message ka jawab — kabhi chup nahi rahega. */
let _fb=0;
export function fallbackReply(text) {
  const t=String(text).toLowerCase();
  if (/(hai to sahi|sahi hai|theek hai|thik hai|ok|acha|accha|hmm)/.test(t)) return 'Haan dost, sahi bola! Ab aage kya karein — mining, ghar, ya follow?';
  const lines=['Samajh gaya dost! Main yahi hoon. Kaam bolo — follow, kha ho, lakdi lao, ghar banao, bachao — sab karunga.','Sun raha hoon dost. Kuch kaam bolo to turant karta hoon.','Haan dost, main saath hoon. Batao aaj kya plan hai?'];
  return smallTalk(text) ?? lines[_fb++ % lines.length];
}
export const HELP_TEXT = 'Main ye sab kar sakta hoon dost: mere piche aao, kha ho, 10 lakdi lao, loha chahiye, ghar banao, bachao, diamond dhundo, khana khao, inventory batao, jump karo, dance karo, teleport karo.';
