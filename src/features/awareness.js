/** Player/entity awareness + inventory intelligence (pure, testable). */
export function awarenessLine(bot, ownerName, friends = []) {
  const players = Object.keys(bot.players ?? {});
  const hostiles = Object.values(bot.entities ?? {}).filter(e => e.kind === 'Hostile mobs').length;
  const drops = Object.values(bot.entities ?? {}).filter(e => e.name === 'item').length;
  const trusted = players.filter(p => p === ownerName || friends.includes(p));
  const unknown = players.filter(p => !trusted.includes(p) && p !== bot.username);
  return `Aas-paas dost: player ${players.length} (${players.join(', ') || 'koi nahi'}), bharose wale ${trusted.length}, anjaan ${unknown.length}, monster ${hostiles}, gira samaan ${drops}.`;
}
export function inventoryReport(bot) {
  const items = bot.inventory?.items() ?? [];
  const cat = n => /sword|axe|bow/.test(n) ? 'hathiyaar' : /pickaxe|shovel|hoe/.test(n) ? 'auzaar'
    : /helmet|chestplate|leggings|boots/.test(n) ? 'armor' : /bread|apple|beef|pork|chicken|carrot|potato/.test(n) ? 'khana'
    : /diamond|emerald|gold|iron|netherite/.test(n) ? 'keemti' : /planks|cobblestone|stone|dirt|log/.test(n) ? 'building' : 'anya';
  const groups = {};
  for (const i of items) { groups[cat(i.name)] = (groups[cat(i.name)] ?? 0) + i.count; }
  const slots = bot.inventory?.slots?.length ?? 46;
  const full = items.length >= slots - 5;
  return `Bag report dost: ${Object.entries(groups).map(([k,v]) => `${k} ${v}`).join(', ') || 'khaali'}${full ? ' ⚠️ bag lagbhag bhar gaya hai, chest me rakho bolo!' : ''}`;
}
