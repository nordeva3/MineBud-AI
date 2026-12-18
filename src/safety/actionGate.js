/**
 * Action gate: every action (deterministic or LLM-proposed) must pass here.
 * The LLM can only PROPOSE a structured action; it never runs code.
 */
export const KNOWN_ACTIONS = new Set([
  'add_friend', 'add_goal', 'advance', 'analytics', 'area', 'auto_gear', 'gear_for_owner', 'awareness', 'backup', 'bag_report', 'bases', 'bridge', 'build', 'chat', 'collect', 'combo_pvp', 'come', 'craft', 'dance', 'defend', 'deposit', 'diagnostics', 'distance', 'drop', 'eat', 'enchant', 'equip', 'explore', 'farm', 'farm_pro', 'fish', 'follow', 'forget_place', 'give', 'go_home', 'goals', 'goto_coords', 'hazard', 'help', 'hunt', 'inventory', 'inventory_query', 'jump', 'ledger', 'look_me', 'mine', 'mission', 'mob_farm', 'nether', 'patrol', 'pause', 'pickup', 'ping', 'places', 'plant', 'players', 'plugins', 'potion', 'preview', 'progress', 'protect_item', 'pvp', 'quest', 'recipe', 'remember_place', 'report', 'resume', 'routine', 'run_workflow', 'save_alias', 'save_workflow', 'sell', 'set_home', 'set_mode', 'set_setting', 'settings', 'sleep', 'smelt', 'sneak', 'status', 'stay', 'stop', 'strip_mine', 'task_status', 'teleport', 'time', 'tools', 'torch', 'trade', 'transactions', 'version', 'wake', 'wave', 'weather',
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
