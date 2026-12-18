/** Plugin registry: skills ko enable/disable, error isolation ke saath. */
export const PLUGIN_CATALOG = [
  { name:'pathfinder', version:'2.4.5', license:'MIT', mc:'1.21.1 tested' },
  { name:'armor-manager', version:'2.0.1', license:'MIT', mc:'1.21.1' },
  { name:'auto-eat', version:'5.0.3', license:'MIT', mc:'1.21.1' },
  { name:'collectblock', version:'1.6.0', license:'MIT', mc:'1.21.1' },
  { name:'prismarine-viewer', version:'-', license:'MIT', mc:'desktop only, phone par band' },
  { name:'mineflayer-builder', version:'-', license:'MIT', mc:'op/creative chahiye, band' },
  { name:'mineflayer-pvp', version:'-', license:'MIT', mc:'apna fair PvP use hota hai' },
  { name:'mineflayer-statemachine', version:'-', license:'MIT', mc:'apna planner use hota hai' },
];
export function pluginLine(memory) {
  const off = new Set(memory.get('pluginsOff') ?? []);
  return 'Plugins dost: ' + PLUGIN_CATALOG.map(p => `${off.has(p.name)?'❌':'✅'} ${p.name}`).join(', ');
}
export function setPlugin(memory, name, enabled) {
  const off = new Set(memory.get('pluginsOff') ?? []);
  enabled ? off.delete(name) : off.add(name);
  memory.set('pluginsOff', [...off]); return [...off];
}
