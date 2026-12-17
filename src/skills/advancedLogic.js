/** Pure decision logic for advanced skills — unit tested, no cheats. */
export function shouldMlg({ velocityY, heightAboveGround, hasWaterBucket }) {
  return hasWaterBucket && velocityY < -0.9 && heightAboveGround > 4 && heightAboveGround < 12;
}
export function shouldBlock({ nearestHostileDist, hasShield, health }) {
  return hasShield && nearestHostileDist != null && nearestHostileDist <= 3 && health <= 14;
}
export function shouldRetreat({ health, food, hostileCount }) {
  return health <= 6 || (health <= 10 && hostileCount >= 3) || (health <= 8 && food <= 4);
}
export function bestGearTier(inventoryNames) {
  const tiers = ['netherite', 'diamond', 'iron', 'stone', 'wooden'];
  for (const t of tiers) if (inventoryNames.some(n => n.startsWith(t + '_'))) return t;
  return 'none';
}
export function nextCraftGoal(inventory) {
  const has = n => (inventory[n] ?? 0) > 0;
  const count = n => inventory[n] ?? 0;
  if (!has('wooden_pickaxe') && !has('stone_pickaxe') && !has('iron_pickaxe') && !has('diamond_pickaxe') && count('oak_planks') < 4 && count('oak_log') === 0) return { item: 'oak_log', why: 'wood chahiye crafting ke liye' };
  if (!has('wooden_pickaxe') && !has('stone_pickaxe') && !has('iron_pickaxe') && !has('diamond_pickaxe'))
    return { item: 'wooden_pickaxe', why: 'pehli pickaxe' };
  if (!has('stone_pickaxe') && !has('iron_pickaxe') && !has('diamond_pickaxe') && count('cobblestone') >= 3)
    return { item: 'stone_pickaxe', why: 'stone upgrade' };
  if (!has('iron_pickaxe') && !has('diamond_pickaxe') && count('iron_ingot') >= 3)
    return { item: 'iron_pickaxe', why: 'iron upgrade, diamond mine kar sakega' };
  if (!has('iron_sword') && !has('diamond_sword') && count('iron_ingot') >= 2)
    return { item: 'iron_sword', why: 'ladai ke liye sword' };
  if (!has('shield') && count('iron_ingot') >= 1) return { item: 'shield', why: 'block karne ke liye' };
  if (!has('water_bucket') && count('iron_ingot') >= 3) return { item: 'bucket', why: 'MLG ke liye bucket' };
  return null;
}
export function stripMineTargetY() { return -54; } // diamond level, above lava lakes mostly
export function isDangerBlock(name) { return /lava|fire|magma|cactus|sweet_berry/.test(name ?? ''); }
export function comboStrafeDirection(tick) { return tick % 4 < 2 ? 'left' : 'right'; }
