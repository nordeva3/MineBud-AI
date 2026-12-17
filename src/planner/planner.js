/** Goal planner + autonomous idle goals. Deterministic survival beats LLM. */
export class Planner {
  constructor() { this.queue = []; this.current = null; }
  enqueue(action) { this.queue.push(action); return this.queue.length; }
  next() { this.current = this.queue.shift() ?? null; return this.current; }
  clear() { this.queue = []; this.current = null; }
  get size() { return this.queue.length; }
}
/** Decide an autonomous goal from verified state only. Returns action or null. */
export function autonomousGoal(state) {
  if (state.health != null && state.health <= 6) return { action: 'eat', args: {}, reason: 'low health' };
  if (state.food != null && state.food <= 6 && state.hasFood) return { action: 'eat', args: {}, reason: 'hungry' };
  if (state.isNight && state.hasBedNearby) return { action: 'sleep', args: {}, reason: 'night' };
  if (state.inventoryFull && state.hasHome) return { action: 'go_home', args: {}, reason: 'inventory full' };
  return null;
}
export function decompose(action) {
  if (action.action === 'collect') return [action, { action: 'status', args: {} }];
  return [action];
}
