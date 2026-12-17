/**
 * Deterministic command parser — Hindi / Hinglish / English.
 * This runs BEFORE any LLM. Known commands never depend on a model.
 * Returns { action, args, raw } or { action: 'chat', args:{text}, raw }.
 */
const RULES = [
  { action: 'stop',    re: /^(stop|ruk|ruk ja|ruk jao|bas|halt)$/i },
  { action: 'follow',  re: /(follow me|mere peeche|peeche aao|saath chalo|follow karo)/i },
  { action: 'come',    re: /(come here|idhar aao|yaha aao|yahan aao|mere paas aao)/i },
  { action: 'stay',    re: /(stay here|yahi ruko|yahin ruko|wait here|yahi rehna)/i },
  { action: 'go_home', re: /(go home|ghar jao|ghar chalo|home jao|base jao)/i },
  { action: 'status',  re: /(what are you doing|kya kar rahe|kya kar rhe|status|tum kahan ho|kahan ho|kaha ho|kha ho|kidhar ho|where are you)/i },
  { action: 'remember_place', re: /(remember this place|ye jagah yaad|is jagah ko yaad|place yaad kar)/i },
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
    if (rule.re.test(clean)) return { action: rule.action, args: {}, raw };
  }
  return { action: 'chat', args: { text: raw }, raw };
}
