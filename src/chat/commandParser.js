/**
 * Deterministic command parser — Hindi / Hinglish / English.
 * This runs BEFORE any LLM. Known commands never depend on a model.
 * Returns { action, args, raw } or { action: 'chat', args:{text}, raw }.
 */
const RULES = [
  { action: 'stop',    re: /^(stop|ruk|ruko|ruk ja|ruk jao|bas|halt|tham|thamo)$/i },
  { action: 'follow',  re: /(follow me|mere peeche|mere piche|mere pichhe|peeche aao|piche aao|pichhe aao|follow|saath chalo|follow karo)/i },
  { action: 'come',    re: /(come here|idhar aao|yaha aao|yahan aao|mere paas aao)/i },
  { action: 'stay',    re: /(stay here|yahi ruko|yahin ruko|wait here|yahi rehna)/i },
  { action: 'go_home', re: /(go home|ghar jao|ghar chalo|home jao|base jao)/i },
  { action: 'status',  re: /(what are you doing|kya kar rahe|kya kar rhe|status|tum kahan ho|kahan ho|kaha ho|kha ho|kidhar ho|where are you)/i },
  { action: 'remember_place', re: /(remember this place|ye jagah yaad|is jagah ko yaad|place yaad kar)/i },
  { action: 'strip_mine', re: /(strip mine|diamond dhundo|diamond dhoondho|diamond mining|mine karo)/i },
  { action: 'auto_gear', re: /(gear banao|advance gear|tools banao|upgrade karo)/i },
  { action: 'deposit', re: /(chest me rakho|chest mein rakho|store karo|samaan rakho)/i },
  { action: 'bridge', re: /(bridge banao|pul banao|bridge karo)/i },
  { action: 'fish', re: /(machhli|fishing|fish karo)/i },
  { action: 'hunt', re: /(shikar|hunting|hunt karo)/i },
  { action: 'plant', re: /(beej bo|bo do|plant karo)/i },
  { action: 'teleport', re: /(teleport|tpa|tp karo|mere paas teleport)/i, args: (t) => /accept/i.test(t) ? { accept: true } : {} },
  { action: 'advance', re: /(advance mode|pro mode|full advance|expert mode)/i },
  { action: 'build',   re: /(ghar banao|ghar bana|build.*house|house banao|base banao|shelter banao)/i },
  { action: 'combo_pvp', re: /(combo|advance pvp|pro fight|full fight)/i },
  { action: 'pvp',     re: /(pvp|ladai|lado|fight|attack karo|maro usko|usko mar|kill karo)/i },
  { action: 'defend',  re: /(bachao|defend|meri raksha|protect me|raksha karo)/i },
  { action: 'farm',    re: /(kheti|farming|farm karo|fasal)/i },
  { action: 'explore', re: /(explore|ghumne chalo|nayi jagah|dhoondho|dhundo)/i },
  { action: 'eat',     re: /(khana khao|kha lo|eat|bhookh)/i },
];

export function parseCommand(text) {
  const raw = String(text ?? '').trim();
  const clean = raw.replace(/[.!?]+$/g, '').trim();
  // collect N item  /  N item collect karo / 32 oak logs lao
  const collect = clean.match(/(?:collect|gather|lao|le aao|chahiye)?\s*(\d{1,3})\s+([a-z_ ]+?)(?:\s+(?:collect|gather|lao|le aao|chahiye|karo))?$/i);
  if (/collect|gather|lao|le aao|chahiye/i.test(clean) && collect) {
    return { action: 'collect', args: { count: Number(collect[1]), item: collect[2].trim().toLowerCase().replace(/\s+/g, '_') }, raw };
  }
  for (const rule of RULES) {
    if (rule.re.test(clean)) return { action: rule.action, args: rule.args ? rule.args(clean) : {}, raw };
  }
  return { action: 'chat', args: { text: raw }, raw };
}
