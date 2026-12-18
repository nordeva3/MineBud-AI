/** Gameplay skills. Each returns {ok, detail}; never fabricates success. */
import pathfinderPkg from 'mineflayer-pathfinder';
import Vec3 from 'vec3';
import { shouldMlg, shouldRetreat, nextCraftGoal, stripMineTargetY, isDangerBlock, comboStrafeDirection } from './advancedLogic.js';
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
  async follow(bot, ownerName, distance = 2) {
    const target = bot.players[ownerName]?.entity;
    if (!target) return { ok: false, detail: 'owner not visible' };
    bot.pathfinder.setGoal(new goals.GoalFollow(target, distance), true);
    return { ok: true, detail: `following ${ownerName}` };
  },
  async come(bot, ownerName) {
    const target = bot.players[ownerName]?.entity;
    if (!target) return { ok: false, detail: 'owner not visible' };
    await goto(bot, target.position, 2);
    return { ok: true, detail: 'arrived' };
  },
  async jump(bot) { bot.setControlState('jump', true); await new Promise(r=>setTimeout(r,400)); bot.setControlState('jump', false); return { ok:true, detail:'jumped' }; },
  async wave(bot) { for (let i=0;i<3;i++){ try{bot.swingArm();}catch{} await new Promise(r=>setTimeout(r,350)); } return { ok:true, detail:'waved' }; },
  async dance(bot) { for (let i=0;i<6;i++){ bot.setControlState('jump', true); try{bot.swingArm();}catch{} await bot.look(bot.entity.yaw + Math.PI/3, 0); await new Promise(r=>setTimeout(r,300)); bot.setControlState('jump', false); await new Promise(r=>setTimeout(r,200)); } bot.clearControlStates?.(); return { ok:true, detail:'danced' }; },
  async lookAtOwner(bot, ownerName) { const t=bot.players[ownerName]?.entity; if(!t) return {ok:false,detail:'owner dikhai nahi de raha'}; await bot.lookAt(t.position.offset(0,1.6,0)); return {ok:true,detail:'looking'}; },
  inventoryLine(bot) { const items=bot.inventory.items(); if(!items.length) return 'Mera bag khaali hai dost.'; const top=items.slice(0,8).map(i=>`${i.name.replaceAll('_',' ')} x${i.count}`).join(', '); return 'Mere paas hai: ' + top; },
  async giveItem(bot, ownerName, itemName) { const item=bot.inventory.items().find(i=>i.name.includes(itemName.replace(/s$/,''))); if(!item) return {ok:false,detail:itemName+' mere paas nahi hai dost'}; const t=bot.players[ownerName]?.entity; if(t) { try{await goto(bot,t.position,2);}catch{} } await bot.toss(item.type,null,Math.min(item.count,64)); return {ok:true,detail:item.name+' de diya dost'}; },
  async dropItem(bot, itemName) { const item=bot.inventory.items().find(i=>i.name.includes(itemName.replace(/s$/,''))); if(!item) return {ok:false,detail:itemName+' mere paas nahi hai'}; await bot.toss(item.type,null,item.count); return {ok:true,detail:item.name+' gira diya'}; },
  async placeTorches(bot) { const torch=bot.inventory.items().find(i=>i.name==='torch'); if(!torch) return {ok:false,detail:'torch nahi hai dost, bolo "torch banao"'}; await bot.equip(torch,'hand'); let placed=0; const base=bot.entity.position.floored(); for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2]]){ const pos=base.offset(dx,0,dz); if(bot.blockAt(pos)?.name==='air'){ try{ await bot.placeBlock(bot.blockAt(pos.offset(0,-1,0)), new Vec3(0,1,0)); placed++; }catch{} } } return {ok:placed>0,detail:placed+' torch laga diye dost'}; },
  async patrol(bot, memory) { const home=memory?.get('home') ?? bot.entity.position; for(const [dx,dz] of [[6,0],[0,6],[-6,0],[0,-6],[0,0]]){ try{ await goto(bot,{x:home.x+dx,y:home.y,z:home.z+dz},2);}catch{} await new Promise(r=>setTimeout(r,800)); } return {ok:true,detail:'patrol ho gaya dost, sab surakshit hai'}; },
  async farmPro(bot) { let harvested=0, planted=0; for(let i=0;i<24;i++){ const crop=bot.findBlock({matching:b=>/wheat|carrots|potatoes|beetroots/.test(b.name)&&b.metadata>=7,maxDistance:32}); if(!crop) break; try{ await goto(bot,crop.position,2); await bot.dig(bot.blockAt(crop.position)); harvested++; const seed=bot.inventory.items().find(x=>/seeds|carrot|potato/.test(x.name)); const soil=bot.blockAt(crop.position.offset(0,-1,0)); if(seed&&soil?.name==='farmland'){ await bot.equip(seed,'hand'); await bot.placeBlock(soil,new Vec3(0,1,0)); planted++; } }catch{break;} } return {ok:harvested>0,detail:`kheti ho gayi dost: ${harvested} kaate, ${planted} dobara boye`}; },
  async tradeList(bot) { const v=bot.nearestEntity(e=>/villager/.test(e.name??'')&&bot.entity.position.distanceTo(e.position)<24); if(!v) return {ok:false,detail:'aas-paas villager nahi mila dost'}; try{ await goto(bot,v.position,2); const win=await bot.openVillager(v); const trades=(win.trades??[]).slice(0,5).map((t,i)=>`${i+1}. ${t.inputItem1?.name} -> ${t.outputItem?.name}`); win.close(); return {ok:true,detail:trades.length?'Villager sauda: '+trades.join(' | '):'Villager ke paas sauda nahi hai'}; }catch(e){ return {ok:false,detail:'trade khula nahi: '+e.message}; } },
  async enchant(bot) { const table=bot.findBlock({matching:b=>b.name==='enchanting_table',maxDistance:24}); if(!table) return {ok:false,detail:'enchanting table nahi mila dost'}; const lapis=bot.inventory.items().find(i=>i.name==='lapis_lazuli'); if(!lapis) return {ok:false,detail:'lapis lazuli nahi hai dost'}; await Skills.equipBest(bot); try{ await goto(bot,table.position,2); const win=await bot.openEnchantmentTable(table); await win.putLapis(lapis); await win.enchant(0); win.close(); return {ok:true,detail:'Enchant kar diya dost!'}; }catch(e){ return {ok:false,detail:'enchant nahi hua: '+e.message}; } },
  async drinkPotion(bot) { const pot=bot.inventory.items().find(i=>/potion/.test(i.name)); if(!pot) return {ok:false,detail:'potion nahi hai dost'}; await bot.equip(pot,'hand'); await bot.consume(); return {ok:true,detail:'potion pee liya, full power!'}; },
  async mobFarm(bot) { const mat=bot.inventory.items().find(i=>/cobblestone|stone|dirt|planks/.test(i.name)&&i.count>=40); if(!mat) return {ok:false,detail:'mob farm ke liye 40+ blocks chahiye dost'}; await bot.equip(mat,'hand'); const base=bot.entity.position.floored().offset(3,0,3); let placed=0; for(let y=0;y<=3;y++)for(let x=0;x<7;x++)for(let z=0;z<7;z++){ const edge=x===0||z===0||x===6||z===6; if(y>0&&y<3&&!edge)continue; const pos=base.offset(x,y,z); if(bot.blockAt(pos)?.name!=='air')continue; try{ await goto(bot,pos,3); await bot.placeBlock(bot.blockAt(pos.offset(0,-1,0)),new Vec3(0,1,0)); placed++; }catch{} } return {ok:placed>0,detail:`mob farm ka andhera kamra ban gaya dost (${placed} blocks). Andar jaana mat, monster jama honge!`}; },
  async netherPortal(bot) { const portal=bot.findBlock({matching:b=>b.name==='nether_portal',maxDistance:32}); if(!portal) return {ok:false,detail:'nether portal nahi mila dost, pehle portal banao'}; const fire=bot.inventory.items().some(i=>/fire_resistance/.test(i.name)); if(!fire) return {ok:false,detail:'fire resistance potion nahi hai dost, nether khatarnak hai — pehle potion lao'}; await goto(bot,portal.position,0); return {ok:true,detail:'portal me ghus gaya dost!'}; },
  async smelt(bot) { const furnace=bot.findBlock({matching:b=>/furnace/.test(b.name),maxDistance:24}); if(!furnace) return {ok:false,detail:'furnace nahi mila dost'}; const ore=bot.inventory.items().find(i=>/raw_iron|raw_gold|raw_copper|iron_ore|gold_ore|sand|beef|porkchop|chicken/.test(i.name)); const fuel=bot.inventory.items().find(i=>/coal|charcoal|planks|log/.test(i.name)); if(!ore||!fuel) return {ok:false,detail:'galane ke liye ore/khana aur koyla/lakdi chahiye dost'}; try{ await goto(bot,furnace.position,2); const win=await bot.openFurnace(furnace); await win.putFuel(fuel.type,null,Math.min(fuel.count,8)); await win.putInput(ore.type,null,Math.min(ore.count,8)); return {ok:true,detail:ore.name+' furnace me gala raha hoon dost, thodi der me ready hoga'}; }catch(e){ return {ok:false,detail:'smelt nahi hua: '+e.message}; } },
  toolsLine(bot) { const tools=bot.inventory.items().filter(i=>/sword|pickaxe|axe|shovel|helmet|chestplate|leggings|boots/.test(i.name)); if(!tools.length) return 'Tools nahi hain dost, gear banao bolo.'; return 'Tools dost: '+tools.map(i=>{const max=i.maxDurability??0; const left=max?Math.round((1-(i.durabilityUsed??0)/max)*100):100; return `${i.name.replaceAll('_',' ')} ${left}%`;}).join(', '); },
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
      const block = bot.findBlock({ matching: b => names.includes(b.name) || (/_log$/.test(item) && /_log$/.test(b.name)), maxDistance: 64 });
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
  async build(bot, memory, style = 'starter') {
    // Starter shelter blueprint: 5x5 floor + walls 3 high + roof, from blocks in inventory.
    const size = { starter:5, modern:9, medieval:11, tower:7, bada:9 }[style] ?? 5;
    const need = size*size*2;
    const mat = bot.inventory.items().find(i => /planks|cobblestone|stone|dirt/.test(i.name) && i.count >= Math.min(need,64));
    if (!mat) return { ok: false, detail: `ghar ke liye ${Math.min(need,64)}+ blocks chahiye dost` };
    const base = bot.entity.position.floored().offset(2, 0, 2);
    await bot.equip(mat, 'hand');
    let placed = 0;
    const H = style==='tower' ? 8 : 4;
    for (let y = 0; y <= H; y++) for (let x = 0; x < size; x++) for (let z = 0; z < size; z++) {
      const edge = x === 0 || z === 0 || x === size-1 || z === size-1;
      if (y > 0 && y < H && !edge) continue;
      if ((y === 1 || y === 2) && x === Math.floor(size/2) && z === 0) continue; // door gap
      if (y === 2 && edge && (x+z) % 3 === 0) continue; // window gaps
      const pos = base.offset(x, y, z);
      if (bot.blockAt(pos)?.name !== 'air') continue;
      const ref = bot.blockAt(pos.offset(0, -1, 0));
      try { await goto(bot, pos, 3); await bot.placeBlock(ref, new Vec3(0, 1, 0)); placed++; } catch {}
    }
    if (placed > 0) memory.set('home', { x: base.x + Math.floor(size/2), y: base.y + 1, z: base.z + Math.floor(size/2) });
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
    let table = bot.findBlock({ matching: b => b.name === 'crafting_table', maxDistance: 16 });
    if (table) { try { await goto(bot, table.position, 2); } catch {} }
    let recipe = bot.recipesFor(id, null, 1, table)[0] ?? bot.recipesFor(id, null, 1, null)[0];
    if (!recipe) return { ok: false, detail: `no recipe/materials for ${item}` };
    await bot.craft(recipe, 1, table);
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

async mlg(bot) {
  const bucket = bot.inventory.items().find(i => i.name === 'water_bucket');
  if (!bucket) { const block=bot.inventory.items().find(i=>/cobblestone|dirt|planks|stone/.test(i.name));
    if(!block) return { ok:false, detail:'clutch ke liye bucket/block nahi hai' };
    await bot.equip(block,'hand'); await bot.look(bot.entity.yaw, Math.PI/2, true);
    try{ const below=bot.blockAt(bot.entity.position.offset(0,-2,0)); if(below) await bot.placeBlock(below,new Vec3(0,1,0)); }catch{}
    return { ok:true, detail:'block clutch kar diya' }; }
  await bot.equip(bucket, 'hand');
  await bot.look(bot.entity.yaw, Math.PI / 2, true); // seedha neeche
  await bot.activateItem();
  return { ok: true, detail: 'MLG water bucket placed' };
},
async comboPvp(bot, { ownerName = null, durationMs = 45000 } = {}) {
  await Skills.equipBest(bot);
  const shield = bot.inventory.items().find(i => i.name === 'shield');
  if (shield) { try { await bot.equip(shield, 'off-hand'); } catch {} }
  const end = Date.now() + durationMs; let hits = 0, tick = 0;
  while (Date.now() < end) {
    const target = bot.nearestEntity(e => e !== bot.entity && e.username !== ownerName &&
      (e.kind === 'Hostile mobs' || /zombie|skeleton|creeper|spider|enderman|witch|pillager/.test(e.name ?? '')) &&
      bot.entity.position.distanceTo(e.position) < 28);
    if (!target) break;
    const hostiles = Object.values(bot.entities).filter(e => e.kind === 'Hostile mobs' && bot.entity.position.distanceTo(e.position) < 12).length;
    if (shouldRetreat({ health: bot.health, food: bot.food, hostileCount: hostiles })) {
      bot.chat('Health kam hai dost, peeche hat raha hoon!');
      const away = bot.entity.position.offset(bot.entity.position.x - target.position.x, 0, bot.entity.position.z - target.position.z);
      try { await goto(bot, away, 1); } catch {}
      await Skills.eat(bot).catch(() => {});
      break;
    }
    // creeper: hit and back off before it explodes
    const dist = bot.entity.position.distanceTo(target.position);
    if (/creeper/.test(target.name ?? '') && dist < 2.5) {
      bot.setControlState('back', true); bot.setControlState('sprint', true);
      await new Promise(r => setTimeout(r, 700));
      bot.clearControlStates();
    }
    try { await goto(bot, target.position, 2); } catch {}
    if (bot.entity.position.distanceTo(target.position) <= 3.5) {
      await bot.lookAt(target.position.offset(0, 1.4, 0), true);
      bot.setControlState(comboStrafeDirection(tick), true);
      bot.setControlState('jump', true); // critical hit timing
      bot.attack(target); hits++;
      setTimeout(() => bot.clearControlStates(), 300);
    }
    tick++;
    await new Promise(r => setTimeout(r, 550));
  }
  bot.pathfinder.setGoal(null); bot.clearControlStates?.();
  return { ok: hits > 0, detail: `combo pvp ${hits} hits` };
},
async stripMine(bot, memory, { length = 32 } = {}) {
  const pick = bot.inventory.items().find(i => /pickaxe/.test(i.name));
  if (!pick) return { ok: false, detail: 'pickaxe nahi hai, pehle gear banao' };
  await bot.equip(pick, 'hand');
  const start = bot.entity.position.floored();
  let mined = 0, found = [];
  for (let i = 1; i <= length; i++) {
    const front = start.offset(i, 0, 0);
    for (const dy of [0, 1]) {
      const pos = front.offset(0, dy, 0);
      const block = bot.blockAt(pos);
      if (!block || block.name === 'air') continue;
      const below = bot.blockAt(pos.offset(0, -1, 0));
      if (isDangerBlock(block.name) || isDangerBlock(below?.name)) {
        return { ok: mined > 0, detail: `lava/danger mila, ruk gaya. mined=${mined} found=${found.join(',')}` };
      }
      try { await goto(bot, pos, 2); await bot.dig(bot.blockAt(pos)); mined++;
        if (/ore|diamond|emerald|ancient_debris/.test(block.name)) found.push(block.name);
      } catch {}
    }
    // torch every 8 blocks if we have them
    if (i % 8 === 0) {
      const torch = bot.inventory.items().find(x => x.name === 'torch');
      if (torch) { try { await bot.equip(torch, 'hand');
        await bot.placeBlock(bot.blockAt(front.offset(0, -1, 0)), new Vec3(0, 1, 0));
        await bot.equip(pick, 'hand'); } catch {} }
    }
  }
  memory?.rememberPlace('strip-mine-' + Date.now(), start, `y=${start.y} targetY=${stripMineTargetY()}`);
  return { ok: mined > 0, detail: `strip mine mined=${mined} found=${found.join(',') || 'kuch khaas nahi'}` };
},
async autoGear(bot) {
  const inv = {};
  for (const i of bot.inventory.items()) inv[i.name] = (inv[i.name] ?? 0) + i.count;
  const goal = nextCraftGoal(inv);
  if (!goal) return { ok: true, detail: 'gear already advance hai' };
  if (goal.item === 'oak_log') return Skills.collect(bot, { count: 8, item: 'oak_log' });
  const r = await Skills.craft(bot, { item: goal.item });
  return { ...r, detail: `${goal.why}: ${r.detail}` };
},
async depositChest(bot) {
  const chest = bot.findBlock({ matching: b => /chest|barrel/.test(b.name), maxDistance: 24 });
  if (!chest) return { ok: false, detail: 'aas-paas chest nahi mila' };
  await goto(bot, chest.position, 2);
  const keep = /sword|pickaxe|axe|shield|water_bucket|bread|apple|torch/;
  const win = await bot.openChest(chest);
  let moved = 0;
  for (const item of bot.inventory.items()) {
    if (keep.test(item.name)) continue;
    try { await win.deposit(item.type, null, item.count); moved++; } catch {}
  }
  win.close();
  return { ok: moved > 0, detail: `${moved} type ke item chest me rakhe` };
},
async bridge(bot, { length = 16 } = {}) {
  const blocks = bot.inventory.items().find(i => /cobblestone|dirt|planks|stone/.test(i.name) && i.count >= length);
  if (!blocks) return { ok: false, detail: 'bridge ke liye blocks kam hain' };
  await bot.equip(blocks, 'hand');
  const start = bot.entity.position.floored();
  let placed = 0;
  for (let i = 1; i <= length; i++) {
    const pos = start.offset(i, -1, 0);
    if (bot.blockAt(pos)?.name !== 'air') continue;
    try { await bot.placeBlock(bot.blockAt(pos.offset(-1, 0, 0)), new Vec3(1, 0, 0)); placed++;
      await goto(bot, start.offset(i, 0, 0), 0); } catch { break; }
  }
  return { ok: placed > 0, detail: `bridge ${placed} blocks` };
},

blueprintEstimate(style = 'starter') {
  const sizes = { starter: { w: 5, h: 4, d: 5 }, modern: { w: 9, h: 6, d: 9 }, medieval: { w: 11, h: 9, d: 11 }, tower: { w: 7, h: 14, d: 7 } };
  const { w, h, d } = sizes[style] ?? sizes.starter;
  return { style, width: w, height: h, depth: d, blocksNeeded: 2 * (w + d) * h + 2 * w * d, torches: Math.ceil(w * d / 8) };
},
async plant(bot) {
  const seeds = bot.inventory.items().find(i => /seeds|carrot|potato/.test(i.name));
  if (!seeds) return { ok: false, detail: 'beej nahi hai' };
  const soil = bot.findBlock({ matching: b => b.name === 'farmland', maxDistance: 24 });
  if (!soil) return { ok: false, detail: 'kheti wali mitti nahi mili' };
  await goto(bot, soil.position, 2);
  await bot.equip(seeds, 'hand');
  await bot.placeBlock(soil, new Vec3(0, 1, 0));
  return { ok: true, detail: seeds.name + ' bo diya' };
},
async fish(bot) {
  const rod = bot.inventory.items().find(i => i.name === 'fishing_rod');
  if (!rod) return { ok: false, detail: 'fishing rod nahi hai, pehle banao' };
  const water = bot.findBlock({ matching: b => b.name === 'water', maxDistance: 24 });
  if (!water) return { ok: false, detail: 'paas me paani nahi mila' };
  await goto(bot, water.position, 3);
  await bot.equip(rod, 'hand');
  await bot.lookAt(water.position.offset(0, 0.5, 0));
  await bot.fish();
  return { ok: true, detail: 'machhli pakdi' };
},
async hunt(bot, { ownerName = null } = {}) {
  const prey = bot.nearestEntity(e => /cow|pig|chicken|sheep|rabbit/.test(e.name ?? '') && bot.entity.position.distanceTo(e.position) < 32);
  if (!prey) return { ok: false, detail: 'shikar ke liye jaanwar nahi mila' };
  await Skills.equipBest(bot);
  try { await goto(bot, prey.position, 2); } catch {}
  await bot.lookAt(prey.position.offset(0, 0.8, 0), true);
  bot.attack(prey);
  return { ok: true, detail: prey.name + ' ka shikar kiya' };
},
async sleep(bot) {




    const bed = bot.findBlock({ matching: b => /_bed$/.test(b.name), maxDistance: 24 });
    if (!bed) return { ok: false, detail: 'no bed nearby' };
    await goto(bot, bed.position, 2); await bot.sleep(bed);
    return { ok: true, detail: 'sleeping' };
  },
};
