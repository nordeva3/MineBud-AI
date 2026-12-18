/** Autonomous brain: OBSERVE -> UNDERSTAND -> PLAN -> PRIORITIZE -> ACT -> VERIFY -> REMEMBER.
 * Deterministic scoring; LLM optional only for chat. No self-modifying code. */
export function observe(state) {
  return {
    health: state.health ?? 20, food: state.food ?? 20,
    inventoryCount: state.inventory?.length ?? 0,
    hasFood: (state.inventory ?? []).some(i => /bread|apple|beef|pork|chicken|carrot|potato|melon/.test(i.name)),
    hasWeapon: (state.inventory ?? []).some(i => /sword|axe/.test(i.name)),
    hasPickaxe: (state.inventory ?? []).some(i => /pickaxe/.test(i.name)),
    wood: (state.inventory ?? []).filter(i => /log|planks/.test(i.name)).reduce((a, i) => a + i.count, 0),
    isNight: state.isNight ?? false, hostileNear: state.hostileNear ?? 0,
    hasHome: state.hasHome ?? false,
  };
}
export function scoreGoals(obs) {
  const goals = [];
  if (obs.health <= 8 && obs.hasFood) goals.push({ action: 'eat', score: 100, why: 'health kam hai' });
  if (obs.food <= 6 && obs.hasFood) goals.push({ action: 'eat', score: 90, why: 'bhookh lagi hai' });
  if (obs.hostileNear > 0 && obs.hasWeapon && obs.health > 10) goals.push({ action: 'combo_pvp', score: 80, why: 'dushman paas hai' });
  if (obs.hostileNear > 0 && obs.health <= 10 && obs.hasHome) goals.push({ action: 'go_home', score: 85, why: 'suraksha ke liye ghar' });
  if (!obs.hasPickaxe) goals.push({ action: 'auto_gear', score: 70, why: 'pickaxe nahi hai' });
  if (obs.wood < 16) goals.push({ action: 'collect', args: { count: 16, item: 'oak_log' }, score: 60, why: 'lakdi kam hai' });
  if (!obs.hasFood) goals.push({ action: 'farm', score: 55, why: 'khana ikattha karna hai' });
  if (obs.inventoryCount >= 30 && obs.hasHome) goals.push({ action: 'deposit', score: 50, why: 'inventory bhara hai' });
  if (obs.isNight && obs.hasHome) goals.push({ action: 'go_home', score: 65, why: 'raat ho gayi' });
  goals.push({ action: 'explore', score: 20, why: 'nayi jagah dekhna' });
  return goals.sort((a, b) => b.score - a.score);
}
export function planNext(state) {
  const obs = observe(state);
  const [top] = scoreGoals(obs);
  return { observation: obs, goal: top };
}
export function learningStats(tasks) {
  const byKind = {};
  for (const t of tasks) {
    byKind[t.kind] ??= { done: 0, failed: 0 };
    if (t.status === 'done') byKind[t.kind].done++;
    if (t.status === 'failed') byKind[t.kind].failed++;
  }
  for (const k of Object.keys(byKind)) {
    const { done, failed } = byKind[k];
    byKind[k].successRate = done + failed ? Math.round(100 * done / (done + failed)) : null;
  }
  return byKind;
}
