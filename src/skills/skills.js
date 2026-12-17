/** Gameplay skills. Each returns {ok, detail}; never fabricates success. */
import pathfinderPkg from 'mineflayer-pathfinder';
import Vec3 from 'vec3';
const { goals } = pathfinderPkg;

export function botState(bot, currentTask = null) {
  return {
    health: bot.health ?? null, food: bot.food ?? null,
    position: bot.entity?.position ? { x: bot.entity.position.x, y: bot.entity.position.y, z: bot.entity.position.z } : null,
    inventory: (bot.inventory?.items() ?? []).map(i => ({ name: i.name, count: i.count })),
    currentTask,
  };
}
export async function goto(bot, pos, range = 1) {
  await bot.pathfinder.goto(new goals.GoalNear(pos.x, pos.y, pos.z, range));
}
export const Skills = {
  async follow(bot, ownerName) {
    const target = bot.players[ownerName]?.entity;
    if (!target) return { ok: false, detail: 'owner not visible' };
    bot.pathfinder.setGoal(new goals.GoalFollow(target, 2), true);
    return { ok: true, detail: `following ${ownerName}` };
  },
  async come(bot, ownerName) {
    const target = bot.players[ownerName]?.entity;
    if (!target) return { ok: false, detail: 'owner not visible' };
    await goto(bot, target.position, 2);
    return { ok: true, detail: 'arrived' };
  },
  async stay(bot) { bot.pathfinder.setGoal(null); bot.clearControlStates?.(); return { ok: true, detail: 'staying' }; },
  async stop(bot) { bot.pathfinder.setGoal(null); bot.clearControlStates?.(); return { ok: true, detail: 'stopped' }; },
  async go_home(bot, memory) {
    const home = memory.get('home');
    if (!home) return { ok: false, detail: 'home not set' };
    await goto(bot, home, 1);
    return { ok: true, detail: 'home' };
  },
  async collect(bot, { count, item }) {
    const names = [item, item.replace(/s$/, ''), item.replace(/_logs$/, '_log')];
    let got = 0;
    for (let attempt = 0; attempt < count + 8 && got < count; attempt++) {
      const block = bot.findBlock({ matching: b => names.includes(b.name), maxDistance: 48 });
      if (!block) break;
      try {
        await goto(bot, block.position, 2);
        const fresh = bot.blockAt(block.position);
        if (fresh && names.includes(fresh.name)) { await bot.dig(fresh); got++; }
      } catch { /* unreachable block: try next */ }
    }
    return { ok: got > 0, detail: `collected ${got}/${count} ${item}`, got };
  },
  async mine(bot, args) { return Skills.collect(bot, { count: args.count ?? 16, item: args.item ?? 'stone' }); },
  async eat(bot) {
    const food = bot.inventory.items().find(i => bot.registry?.foodsByName?.[i.name] || /bread|apple|beef|pork|chicken|carrot|potato|melon|berries/.test(i.name));
    if (!food) return { ok: false, detail: 'no food in inventory' };
    await bot.equip(food, 'hand'); await bot.consume();
    return { ok: true, detail: `ate ${food.name}` };
  },
  async farm(bot) {
    const crop = bot.findBlock({ matching: b => /wheat|carrots|potatoes|beetroots/.test(b.name) && b.metadata >= 7, maxDistance: 32 });
    if (!crop) return { ok: false, detail: 'no mature crop nearby' };
    await goto(bot, crop.position, 2); await bot.dig(bot.blockAt(crop.position));
    return { ok: true, detail: `harvested ${crop.name}` };
  },
  async build(bot, memory) {
    // Starter shelter blueprint: 5x5 floor + walls 3 high + roof, from blocks in inventory.
    const mat = bot.inventory.items().find(i => /planks|cobblestone|stone|dirt/.test(i.name) && i.count >= 40);
    if (!mat) return { ok: false, detail: 'need 40+ building blocks in inventory' };
    const base = bot.entity.position.floored().offset(2, 0, 2);
    await bot.equip(mat, 'hand');
    let placed = 0;
    for (let y = 0; y <= 3; y++) for (let x = 0; x < 5; x++) for (let z = 0; z < 5; z++) {
      const edge = x === 0 || z === 0 || x === 4 || z === 4;
      if (y > 0 && y < 3 && !edge) continue;
      if (y === 1 && x === 2 && z === 0) continue; // door gap
      const pos = base.offset(x, y, z);
      if (bot.blockAt(pos)?.name !== 'air') continue;
      const ref = bot.blockAt(pos.offset(0, -1, 0));
      try { await goto(bot, pos, 3); await bot.placeBlock(ref, new Vec3(0, 1, 0)); placed++; } catch {}
    }
    if (placed > 0) memory.set('home', { x: base.x + 2, y: base.y + 1, z: base.z + 2 });
    return { ok: placed > 0, detail: `placed ${placed} blocks` };
  },
  async explore(bot, memory) {
    const p = bot.entity.position;
    const target = { x: p.x + (Math.random() * 64 - 32), y: p.y, z: p.z + (Math.random() * 64 - 32) };
    try { await goto(bot, target, 2); } catch { return { ok: false, detail: 'explore path blocked' }; }
    memory.rememberPlace('explored-' + Date.now(), bot.entity.position, 'auto exploration');
    return { ok: true, detail: 'explored new area' };
  },
  async craft(bot, { item = 'crafting_table' } = {}) {
    const id = bot.registry?.itemsByName?.[item]?.id;
    if (id == null) return { ok: false, detail: `unknown item ${item}` };
    const recipe = bot.recipesFor(id, null, 1, null)[0];
    if (!recipe) return { ok: false, detail: `no recipe/materials for ${item}` };
    await bot.craft(recipe, 1, null);
    return { ok: true, detail: `crafted ${item}` };
  },
  async equipBest(bot) {
    const rank = n => /netherite/.test(n) ? 5 : /diamond/.test(n) ? 4 : /iron/.test(n) ? 3 : /stone|golden/.test(n) ? 2 : /wooden|leather/.test(n) ? 1 : 0;
    const weapon = bot.inventory.items().filter(i => /sword|axe/.test(i.name)).sort((a, b) => rank(b.name) - rank(a.name))[0];
    if (weapon) { try { await bot.equip(weapon, 'hand'); } catch {} }
    for (const [slot, re] of [['head', /helmet/], ['torso', /chestplate/], ['legs', /leggings/], ['feet', /boots/]]) {
      const piece = bot.inventory.items().filter(i => re.test(i.name)).sort((a, b) => rank(b.name) - rank(a.name))[0];
      if (piece) { try { await bot.equip(piece, slot); } catch {} }
    }
    return weapon?.name ?? 'fist';
  },
  async pvp(bot, { targetName = null, ownerName = null, durationMs = 30000 } = {}) {
    // Fair fight only: owner-commanded target or nearest hostile mob.
    // Never attacks the owner. No aimbot/cheat mechanics — normal chase + swing.
    const weapon = await Skills.equipBest(bot);
    const end = Date.now() + durationMs;
    let hits = 0;
    while (Date.now() < end) {
      let target = null;
      if (targetName && targetName !== ownerName) target = bot.players[targetName]?.entity;
      if (!target) {
        target = bot.nearestEntity(e => e !== bot.entity && e.username !== ownerName &&
          (e.kind === 'Hostile mobs' || /zombie|skeleton|creeper|spider|enderman/.test(e.name ?? '')) &&
          bot.entity.position.distanceTo(e.position) < 24);
      }
      if (!target) break;
      try { await goto(bot, target.position, 2); } catch {}
      const dist = bot.entity.position.distanceTo(target.position);
      if (dist <= 3.5) {
        await bot.lookAt(target.position.offset(0, 1.4, 0), true);
        bot.setControlState('jump', true);
        bot.attack(target); hits++;
        setTimeout(() => bot.setControlState('jump', false), 250);
      }
      await new Promise(r => setTimeout(r, 600));
      if (bot.health <= 6) { await Skills.eat(bot).catch(() => {}); }
    }
    bot.pathfinder.setGoal(null); bot.clearControlStates?.();
    return { ok: hits > 0, detail: `pvp with ${weapon}, ${hits} swings` };
  },
  async sleep(bot) {
    const bed = bot.findBlock({ matching: b => /_bed$/.test(b.name), maxDistance: 24 });
    if (!bed) return { ok: false, detail: 'no bed nearby' };
    await goto(bot, bed.position, 2); await bot.sleep(bed);
    return { ok: true, detail: 'sleeping' };
  },
};
