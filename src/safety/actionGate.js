/**
 * Action gate: every action (deterministic or LLM-proposed) must pass here.
 * The LLM can only PROPOSE a structured action; it never runs code.
 */
export const KNOWN_ACTIONS = new Set([
  'follow','come','stay','stop','go_home','collect','chat','remember_place','status',
  'mine','farm','build','explore','craft','eat','sleep','pvp','defend','combo_pvp','strip_mine','auto_gear','deposit','bridge','advance','teleport','fish','hunt','plant'
]);

export function validateAction(action, config) {
  if (!action || typeof action.action !== 'string') return { ok: false, reason: 'missing action name' };
  if (!KNOWN_ACTIONS.has(action.action)) return { ok: false, reason: `unknown action: ${action.action}` };
  const allowed = config?.safety?.allowedActions;
  if (Array.isArray(allowed) && allowed.length && !allowed.includes(action.action)) {
    return { ok: false, reason: `action not allowed by config: ${action.action}` };
  }
  if (config?.safety?.emergencyStop && action.action !== 'stop') {
    return { ok: false, reason: 'emergency stop is active' };
  }
  if (action.action === 'collect') {
    const { count, item } = action.args ?? {};
    if (!Number.isInteger(count) || count < 1 || count > 256) return { ok: false, reason: 'collect count must be 1-256' };
    if (!/^[a-z0-9_]+$/.test(item ?? '')) return { ok: false, reason: 'invalid item name' };
  }
  return { ok: true };
}

export function isOwner(username, config) {
  const owners = config?.owner?.usernames ?? [];
  return owners.length > 0 && owners.includes(username);
}
