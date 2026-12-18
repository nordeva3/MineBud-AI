/** Permission levels: owner > trusted > guest > unknown.
 * Owner sab kuch; trusted sirf safe kaam (status/follow/eat); baaki ignore.
 * Settings/memory/permission badalna sirf owner. */
export const LEVELS = { owner: 3, trusted: 2, guest: 1, unknown: 0 };
const TRUSTED_ACTIONS = new Set(['status', 'follow', 'come', 'stay', 'eat', 'smalltalk']);
export function permissionLevel(username, config) {
  if (!username) return 'unknown';
  if ((config.owner?.usernames ?? []).includes(username)) return 'owner';
  if ((config.trusted?.usernames ?? []).includes(username)) return 'trusted';
  return 'unknown';
}
export function canDo(username, action, config) {
  const level = permissionLevel(username, config);
  if (level === 'owner') return { allowed: true, level };
  if (level === 'trusted' && TRUSTED_ACTIONS.has(action)) return { allowed: true, level };
  return { allowed: false, level, reason: level === 'trusted' ? 'ye kaam sirf owner bol sakta hai' : 'sirf owner ki baat manunga' };
}
export function isProtected(pos, protectedAreas = []) {
  return protectedAreas.some(a =>
    Math.abs(pos.x - a.x) <= (a.radius ?? 16) &&
    Math.abs(pos.z - a.z) <= (a.radius ?? 16) &&
    Math.abs((pos.y ?? 64) - (a.y ?? 64)) <= 32);
}
export class BlockChangeBudget {
  constructor(limit = 500) { this.limit = limit; this.used = 0; }
  tryUse(n = 1) { if (this.used + n > this.limit) return false; this.used += n; return true; }
  reset() { this.used = 0; }
}
export function explainDecision(goal, observation) {
  const confidence = goal.score >= 80 ? 'high' : goal.score >= 50 ? 'medium' : 'low';
  return { action: goal.action, why: goal.why, score: goal.score, confidence,
    context: { health: observation.health, food: observation.food, hostileNear: observation.hostileNear } };
}
export class ChatRateLimiter {
  constructor({ maxPerMinute = 12, quietHours = null } = {}) {
    this.max = maxPerMinute; this.quietHours = quietHours; this.sent = [];
  }
  allow(now = Date.now(), hour = new Date(now).getHours()) {
    if (this.quietHours && hour >= this.quietHours[0] && hour < this.quietHours[1]) return false;
    this.sent = this.sent.filter(t => now - t < 60000);
    if (this.sent.length >= this.max) return false;
    this.sent.push(now);
    return true;
  }
}
export function resourceReport(inventory, reserves = { bread: 4, oak_log: 16, torch: 8 }) {
  const counts = {};
  for (const i of inventory) counts[i.name] = (counts[i.name] ?? 0) + i.count;
  const shortages = Object.entries(reserves)
    .filter(([name, need]) => (counts[name] ?? 0) < need)
    .map(([name, need]) => ({ name, have: counts[name] ?? 0, need }));
  return { counts, shortages };
}
export function detectStuck(positions, threshold = 0.5) {
  if (positions.length < 3) return false;
  const first = positions[0], last = positions[positions.length - 1];
  const moved = Math.hypot(last.x - first.x, last.z - first.z);
  return moved < threshold;
}
export const PERFORMANCE_MODES = {
  low: { scanIntervalMs: 30000, autonomyMs: 30000, label: 'Low Resource (battery bachegi)' },
  balanced: { scanIntervalMs: 15000, autonomyMs: 15000, label: 'Balanced' },
  performance: { scanIntervalMs: 5000, autonomyMs: 8000, label: 'Performance' },
};
