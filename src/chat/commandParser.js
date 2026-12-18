/**
 * Deterministic command parser — Hindi / Hinglish / English.
 * This runs BEFORE any LLM. Known commands never depend on a model.
 * Returns { action, args, raw } or { action: 'chat', args:{text}, raw }.
 */
const ITEM_HINDI = { lakdi:'oak_log', lakdiyan:'oak_log', wood:'oak_log', patthar:'stone', stone:'stone', loha:'iron_ore', iron:'iron_ore', sona:'gold_ore', gold:'gold_ore', heera:'diamond_ore', diamond:'diamond_ore', koyla:'coal_ore', coal:'coal_ore', ret:'sand', sand:'sand', mitti:'dirt', dirt:'dirt' };
const SYNONYMS = [
  [/^(mere paas aa|idhar aa|come near me|mere pass aao)$/i, 'come'],
  [/^(wood la|lakdi la|get me some wood|mere liye lakdi collect kar)$/i, 'collect_wood'],
  [/^(wait for me|mera wait karo|yahi ruko)$/i, 'stay'],
  [/^(keep some distance|door se follow karo)$/i, 'follow_far'],
];
const RULES = [
  { action: 'build', re: /(ek ghar bana|ghar banana hai|ghar bana do|house bana)/i },
  { action: 'stay', re: /(yahin ruk|yahi ruk|bas ab ruk|yahin reh|yahi reh)/i },
  { action: 'task_status', re: /(current task|apna task batao|abhi kya kaam kar|kaam kya chal raha)/i },
  { action: 'help', re: /^(help|madad|commands|kya kar sakte ho|kya kya kar sakte)$/i },
  { action: 'jump', re: /(jump karo|koodo|kudo|uchlo)/i },
  { action: 'dance', re: /(dance|nacho|naach)/i },
  { action: 'wave', re: /(haath hilao|hath hilao|wave karo|hi bolo)/i },
  { action: 'look_me', re: /(meri taraf dekho|idhar dekho|look at me)/i },
  { action: 'inventory', re: /(inventory|bag me kya|paas kya hai|samaan batao|items batao)/i },
  { action: 'set_home', re: /(ye ghar hai|ghar set|home set|yehi ghar)/i },
  { action: 'players', re: /(kitne player|kaun kaun hai|players batao|online kaun)/i },
  { action: 'time', re: /(time kya|samay|din hai ya raat|raat hai kya)/i },
  { action: 'progress', re: /(kya kar raha|kya kar rhe|kitna time lagega|progress batao|kaam kaha tak)/i },
  { action: 'pause', re: /^(ruk ja|pause karo|task roko)$/i },
  { action: 'resume', re: /^(phir shuru karo|resume karo|kaam jaari rakho)$/i },
  { action: 'sneak', re: /(jhuko|sneak karo|crouch karo)/i },
  { action: 'routine', re: /(routine batao|daily routine|aaj ka plan)/i },
  { action: 'hazard', re: /(khatra check|hazard|aas paas lava)/i },
  { action: 'transactions', re: /(transaction|len den|hisab batao)/i },
  { action: 'analytics', re: /(analytics|performance batao|success rate)/i },
  { action: 'version', re: /(version batao|compatibility check)/i },
  { action: 'goals', re: /(goal batao|goals batao|mera goal)/i },
  { action: 'ledger', re: /(ledger|resource report|samaan hisaab)/i },
  { action: 'awareness', re: /(aas paas kaun|aas-paas kaun|kaun hai yaha|nearby batao)/i },
  { action: 'bag_report', re: /(bag report|inventory report|samaan report)/i },
  { action: 'diagnostics', re: /(diagnostics|health check|system check|kya kharab hai)/i },
  { action: 'weather', re: /(mausam batao|weather batao|baarish hai kya)/i },
  { action: 'bases', re: /(base batao|ghar list|bases batao)/i },
  { action: 'settings', re: /(settings batao|meri settings)/i },
  { action: 'plugins', re: /(plugins batao|plugin list)/i },
  { action: 'ping', re: /^(ping|latency batao)$/i },
  { action: 'area', re: /(area batao|biome|ye jagah kaisi)/i },
  { action: 'tools', re: /(tools check|tool durability|auzaar check)/i },
  { action: 'smelt', re: /(smelt karo|loha galao|furnace chalao|pakao)/i },
  { action: 'quest', re: /(quest|mission|aaj ka kaam)/i },
  { action: 'report', re: /(report batao|diary|aaj kya kiya)/i },
  { action: 'backup', re: /(backup karo|yaad save)/i },
  { action: 'trade', re: /(villager|sauda karo|trade karo)/i },
  { action: 'enchant', re: /(enchant karo|jaadu karo)/i },
  { action: 'potion', re: /(potion peeyo|dawai peeyo)/i },
  { action: 'mob_farm', re: /(mob farm|monster farm)/i },
  { action: 'nether', re: /(nether chalo|nether jao)/i },
  { action: 'sell', re: /(samaan becho|sell karo|bech do)/i },
  { action: 'farm_pro', re: /(poori kheti|farm pro|khet sambhalo)/i },
  { action: 'sleep', re: /(so jao|sona hai|bed par so|sleep karo)/i },
  { action: 'wake', re: /^(utho|uth jao|wake up)$/i },
  { action: 'torch', re: /(torch lagao|roshni karo|light lagao)/i },
  { action: 'patrol', re: /(guard karo|pehra do|patrol karo|ghar ki raksha)/i },
  { action: 'distance', re: /(kitni door|distance batao|mere se kitna door)/i },
  { action: 'places', re: /(jagah batao|places batao|yaad jagah|saved places)/i },
  { action: 'pickup', re: /(samaan uthao|items uthao|pickup karo|gira samaan)/i },
  { action: 'equip', re: /(armor pehno|talwaar nikalo|sword nikalo|gear pehno|ready ho jao)/i },
  { action: 'stop',    re: /^(stop|ruk|ruko|ruk ja|ruk jao|bas|halt|tham|thamo)$/i },
  { action: 'follow',  re: /(follow me|mere peeche|mere piche|mere pichhe|peeche aao|piche aao|pichhe aao|follow|saath chalo|follow karo)/i },
  { action: 'come',    re: /(come here|idhar aao|yaha aao|yahan aao|mere paas aao)/i },
  { action: 'stay',    re: /(stay here|yahi ruko|yahin ruko|wait here|yahi rehna)/i },
  { action: 'go_home', re: /(go home|ghar jao|ghar chalo|home jao|base jao)/i },
  { action: 'status',  re: /(what are you doing|kya kar rahe|kya kar rhe|status|tum kahan ho|kahan ho|kaha ho|kha ho|kidhar ho|where are you)/i },
  { action: 'remember_place', re: /(remember this place|ye jagah yaad|is jagah ko yaad|place yaad kar)/i },
  { action: 'strip_mine', re: /(strip mine|diamond dhundo|diamond dhoondho|diamond mining|mine karo)/i },
  { action: 'gear_for_owner', re: /(mere liye (gear|tools|talwaar|pickaxe)|mujhe gear|mere liye bhi)/i },
  { action: 'auto_gear', re: /(gear banao|advance gear|tools banao|upgrade karo)/i },
  { action: 'deposit', re: /(chest me rakho|chest mein rakho|store karo|samaan rakho)/i },
  { action: 'bridge', re: /(bridge banao|pul banao|bridge karo)/i },
  { action: 'fish', re: /(machhli|fishing|fish karo)/i },
  { action: 'hunt', re: /(shikar|hunting|hunt karo)/i },
  { action: 'plant', re: /(beej bo|bo do|plant karo)/i },
  { action: 'teleport', re: /(teleport|tpa|tp karo|mere paas teleport)/i, args: (t) => /accept/i.test(t) ? { accept: true } : {} },
  { action: 'advance', re: /(advance mode|pro mode|full advance|expert mode)/i },
  { action: 'build',   re: /(ghar banao|ghar bana|ghar bnao|ghar bnado|ghar banado|build.*house|house banao|base banao|shelter banao)/i },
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
  const syn = SYNONYMS.find(([re]) => re.test(clean));
  if (syn) {
    if (syn[1] === 'collect_wood') return { action:'collect', args:{count:16,item:'oak_log'}, raw };
    if (syn[1] === 'follow_far') return { action:'follow', args:{distance:5}, raw };
    return { action: syn[1], args:{}, raw };
  }
  const mode = clean.match(/^mode (manual|assisted|autonomous|mission|follow|survival|builder|explorer|gathering|idle|emergency)$/i);
  if (mode) return { action:'set_mode', args:{mode:mode[1].toLowerCase()}, raw };
  const alias = clean.match(/^alias banao ([a-z0-9_]+) = (.+)$/i);
  if (alias) return { action:'save_alias', args:{name:alias[1], command:alias[2]}, raw };
  const preview = clean.match(/^preview (.+)$/i);
  if (preview) return { action:'preview', args:{text:preview[1]}, raw };
  const invQ = clean.match(/kitn[aei]\s+([a-z_ ]+?)\s+(hai|hain|hai\?)?$/i) || clean.match(/mere paas kitne\s+([a-z_ ]+?)\s+hain/i);
  if (invQ && /(kitna|kitne|kitni)/i.test(clean)) {
    const map = { iron:'iron', loha:'iron', diamonds:'diamond', diamond:'diamond', heere:'diamond', gold:'gold', sona:'gold', lakdi:'log', wood:'log' };
    const word = invQ[1].trim().toLowerCase();
    return { action:'inventory_query', args:{ item: map[word] ?? word.replace(/\s+/g,'_') }, raw };
  }
  const recipe = clean.match(/^(.+?) (?:ki )?recipe(?: batao)?$/i);
  if (recipe) return { action:'recipe', args:{item:recipe[1]}, raw };
  const goal = clean.match(/^goal banao (.+)$/i);
  if (goal) return { action:'add_goal', args:{text:goal[1]}, raw };
  const workflow = clean.match(/^workflow banao ([a-z0-9_]+):\s*(.+)$/i);
  if (workflow) return { action:'save_workflow', args:{name:workflow[1], steps:workflow[2].split(',').map(x=>x.trim())}, raw };
  const runWf = clean.match(/^workflow chalao ([a-z0-9_]+)$/i);
  if (runWf) return { action:'run_workflow', args:{name:runWf[1]}, raw };
  const gotoCmd = clean.match(/^(?:waha jao|goto|jao)\s+(-?\d+)\s+(-?\d+)\s+(-?\d+)$/i);
  if (gotoCmd) return { action:'goto_coords', args:{x:+gotoCmd[1],y:+gotoCmd[2],z:+gotoCmd[3]}, raw };
  const mission = clean.match(/^mission banao (.+)$/i);
  if (mission) return { action:'mission', args:{text:mission[1]}, raw };
  const forget = clean.match(/^bhool jao (.+)$/i);
  if (forget) return { action:'forget_place', args:{name:forget[1].trim()}, raw };
  const protect = clean.match(/^protect karo (.+)$/i);
  if (protect) return { action:'protect_item', args:{item:protect[1].trim().toLowerCase().replace(/\s+/g,'_')}, raw };
  const setCmd = clean.match(/^(autonomy|personality|reply|chat|follow distance)\s+(\S+)$/i);
  if (setCmd) return { action:'set_setting', args:{ key:setCmd[1].toLowerCase(), value:setCmd[2].toLowerCase() }, raw };
  const friend = clean.match(/^dost add ([A-Za-z0-9_]{3,16})$/i);
  if (friend) return { action:'add_friend', args:{name:friend[1]}, raw };
  const bigHouse = clean.match(/(modern|medieval|tower|bada)\s+ghar banao/i);
  if (bigHouse) return { action:'build', args:{style:bigHouse[1].toLowerCase()}, raw };
  const craft = clean.match(/([a-z_ ]+?)\s+(banao|craft karo)$/i);
  if (craft && !/(ghar|house|base|bridge|pul|gear|tools|mob farm|monster farm)/i.test(craft[1])) {
    const map = { 'crafting table':'crafting_table','pickaxe':'wooden_pickaxe','kulhadi':'wooden_axe','talwaar':'wooden_sword','sword':'wooden_sword','bed':'white_bed','bistar':'white_bed','chest':'chest','torch':'torch','furnace':'furnace','bhatti':'furnace' };
    const key = craft[1].trim().toLowerCase();
    return { action: 'craft', args: { item: map[key] ?? key.replace(/\s+/g,'_') }, raw };
  }
  // Hindi item collect: "10 lakdi lao" / "lakdi lao" / "loha chahiye"
  const hindi = clean.match(/(?:(\d{1,3})\s+)?(lakdiyan|lakdi|patthar|loha|sona|heera|koyla|ret|mitti)\b.*(lao|le aao|chahiye|collect|todo|nikalo)?/i);
  if (hindi && /(lao|le aao|chahiye|collect|todo|nikalo)/i.test(clean)) {
    return { action: 'collect', args: { count: hindi[1] ? Number(hindi[1]) : 16, item: ITEM_HINDI[hindi[2].toLowerCase()] }, raw };
  }
  if (/^(saman|samaan|items?)\s+(do|de do|batao)$/i.test(clean)) return { action:'inventory', args:{}, raw };
  // give/drop: "bread do" / "talwaar girao"
  const give = clean.match(/^([a-z_ ]+?)\s+(do|de do|mujhe do)$/i);
  if (give && !/^(beej|khana|paani)/i.test(give[1]) && !/(ghar|house|base|bana)/i.test(give[1])) return { action: 'give', args: { item: ({lakdi:'oak_log',patthar:'stone',loha:'iron_ingot',sona:'gold_ingot',heera:'diamond',talwaar:'sword',iron:'iron_ingot',khana:'bread',koyla:'coal',sona:'gold_ingot'})[give[1].trim().toLowerCase()] ?? give[1].trim().toLowerCase().replace(/\s+/g,'_') }, raw };
  const drop = clean.match(/^([a-z_ ]+?)\s+(girao|drop karo|phenko)$/i);
  if (drop) return { action: 'drop', args: { item: drop[1].trim().toLowerCase().replace(/\s+/g,'_') }, raw };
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
