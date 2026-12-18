/** Redstone architect: design plans + material lists (construction owner-approved only). */
export const REDSTONE_DESIGNS = {
  auto_farm: { name: 'Automatic crop farm', materials: { piston: 4, observer: 4, redstone: 16, hopper: 2, chest: 2, water_bucket: 1 },
    stages: ['khet ki jagah chuno', 'paani ki nahar banao', 'piston-observer lagao', 'hopper-chest collection', 'test harvest'] },
  item_sorter: { name: 'Item sorter storage', materials: { hopper: 10, chest: 6, redstone: 20, comparator: 5, repeater: 5 },
    stages: ['storage wall banao', 'hopper line lagao', 'filter items set karo', 'test items dalo'] },
  auto_door: { name: 'Automatic door', materials: { piston: 4, pressure_plate: 2, redstone: 8 },
    stages: ['darwaze ki jagah', 'piston lagao', 'pressure plate wiring', 'test'] },
  mob_farm: { name: 'Mob farm', materials: { cobblestone: 256, hopper: 4, chest: 2, water_bucket: 2 },
    stages: ['uncha platform', 'paani ki dhara', 'collection hopper', 'AFK spot'] },
};
export function redstonePlan(designKey, inventory = []) {
  const design = REDSTONE_DESIGNS[designKey];
  if (!design) return { ok: false, detail: 'design nahi mila: ' + Object.keys(REDSTONE_DESIGNS).join(', ') };
  const counts = {};
  for (const i of inventory) counts[i.name] = (counts[i.name] ?? 0) + i.count;
  const missing = Object.entries(design.materials)
    .filter(([name, need]) => (counts[name] ?? 0) < need)
    .map(([name, need]) => ({ name, have: counts[name] ?? 0, need }));
  return { ok: true, design: design.name, stages: design.stages, materials: design.materials, missing,
    ready: missing.length === 0 };
}
export const AGENT_ROLES = ['builder', 'miner', 'explorer', 'farmer', 'defender', 'resource_manager'];
export function assignRoles(agents, tasks) {
  // Har agent ko uske role ka task; server permission ke bina multi-agent nahi chalega.
  return tasks.map((task, i) => ({ task, agent: agents[i % agents.length] ?? null }));
}
