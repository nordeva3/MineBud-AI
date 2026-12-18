/** Priority scheduler + project manager + plugin registry (pure, tested). */
export class Scheduler {
  constructor() { this.tasks = []; }
  add(task) {
    if (this.tasks.some(t => t.action === task.action && t.status === 'pending')) return false; // duplicate rokna
    this.tasks.push({ ...task, status: 'pending', addedAt: Date.now() });
    this.tasks.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
    return true;
  }
  next() { const t = this.tasks.find(t => t.status === 'pending'); if (t) t.status = 'running'; return t ?? null; }
  complete(action, ok) { const t = this.tasks.find(t => t.action === action && t.status === 'running'); if (t) t.status = ok ? 'done' : 'failed'; }
  list() { return [...this.tasks]; }
}
export class ProjectManager {
  constructor(memory) { this.memory = memory; }
  create(name, subtasks) {
    const projects = this.memory.get('projects', {});
    projects[name] = { name, subtasks: subtasks.map(s => ({ title: s, done: false })), createdAt: Date.now() };
    this.memory.set('projects', projects);
    return projects[name];
  }
  progress(name) {
    const p = this.memory.get('projects', {})[name];
    if (!p) return null;
    const done = p.subtasks.filter(s => s.done).length;
    return { name, done, total: p.subtasks.length, percent: p.subtasks.length ? Math.round(100 * done / p.subtasks.length) : 0 };
  }
  completeSubtask(name, title) {
    const projects = this.memory.get('projects', {});
    const st = projects[name]?.subtasks.find(s => s.title === title);
    if (st) { st.done = true; this.memory.set('projects', projects); }
    return this.progress(name);
  }
}
export class PluginRegistry {
  constructor() { this.plugins = new Map(); }
  register(plugin) {
    const required = ['name', 'version', 'description', 'supportedVersions'];
    for (const f of required) if (!plugin[f]) throw new Error(`plugin me ${f} missing hai`);
    if (plugin.trusted !== true) throw new Error('untrusted plugin reject: ' + plugin.name);
    this.plugins.set(plugin.name, { enabled: true, ...plugin });
    return plugin.name;
  }
  disable(name) { const p = this.plugins.get(name); if (p) p.enabled = false; }
  list() { return [...this.plugins.values()].map(p => ({ name: p.name, version: p.version, enabled: p.enabled })); }
}
export function simulateGoal(state, goalAction) {
  // Simulation sirf andaza hai, asal gameplay result nahi — aise hi label hoga.
  const inv = state.inventory ?? [];
  const needs = { build: 40, strip_mine: 1, collect: 0, combo_pvp: 1 };
  const blocks = inv.filter(i => /log|planks|stone|cobblestone|dirt/.test(i.name)).reduce((a, i) => a + i.count, 0);
  const ok = goalAction === 'build' ? blocks >= needs.build : true;
  return { simulated: true, goal: goalAction, feasible: ok,
    note: ok ? 'simulation: ho sakta hai (asal result server par hi pata chalega)' : `simulation: blocks kam hain (${blocks}/40)` };
}
export function compareVersions(a, b) {
  const pa = a.split('.').map(Number), pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) { if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) - (pb[i] ?? 0); }
  return 0;
}
