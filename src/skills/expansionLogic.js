/** Pure logic for expansion modules — unit tested. */
export function categorizeLoot(items) {
  const cats = { food: [], tools: [], weapons: [], armor: [], blocks: [], valuables: [], other: [] };
  for (const i of items) {
    const n = i.name;
    if (/bread|apple|beef|pork|chicken|carrot|potato|melon|fish|cod|salmon/.test(n)) cats.food.push(i);
    else if (/pickaxe|axe|shovel|hoe|fishing_rod|shears/.test(n)) cats.tools.push(i);
    else if (/sword|bow|crossbow|trident|arrow/.test(n)) cats.weapons.push(i);
    else if (/helmet|chestplate|leggings|boots|shield/.test(n)) cats.armor.push(i);
    else if (/diamond|emerald|gold|netherite|ancient_debris/.test(n)) cats.valuables.push(i);
    else if (/log|planks|stone|cobblestone|dirt|sand|glass/.test(n)) cats.blocks.push(i);
    else cats.other.push(i);
  }
  return cats;
}
export function durabilityWarnings(items) {
  return items.filter(i => i.maxDurability && i.durabilityUsed != null &&
    (i.maxDurability - i.durabilityUsed) / i.maxDurability < 0.2)
    .map(i => ({ name: i.name, remaining: i.maxDurability - i.durabilityUsed }));
}
export function worldAwareness({ timeOfDay, isRaining, biome, dimension }) {
  const phase = timeOfDay < 1000 ? 'subah' : timeOfDay < 12000 ? 'din' : timeOfDay < 13000 ? 'shaam' : 'raat';
  return { phase, isNight: phase === 'raat', weather: isRaining ? 'baarish' : 'saaf', biome: biome ?? 'unknown', dimension: dimension ?? 'overworld',
    advice: phase === 'raat' ? 'raat hai, ghar/torch ke paas raho' : isRaining ? 'baarish hai, fislan sambhalo' : 'mausam theek hai, kaam kar sakte hain' };
}
export function deathRecoveryPlan(lastPos, home) {
  if (!lastPos) return { steps: ['respawn point par ruko', 'owner ko batao'], target: home ?? null };
  return { target: lastPos, steps: [
    `death jagah yaad ki: ${Math.round(lastPos.x)}, ${Math.round(lastPos.y)}, ${Math.round(lastPos.z)}`,
    'khana aur basic gear lo', 'death jagah par jaakar samaan uthao', 'ghar wapas aao'] };
}
