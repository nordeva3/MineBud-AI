import { loadConfig } from './config/loadConfig.js';
import { Memory } from './memory/memory.js';
import { MineBud } from './bot/bot.js';
import { startDashboard } from './dashboard/server.js';

// PartialReadError: server ke bade item data par aane wala harmless warning hai, bot chalta rehta hai
const _err = console.error.bind(console);
console.error = (...a) => { if (a.some(x => String(x?.stack ?? x).includes('PartialReadError'))) return; _err(...a); };
const _write = process.stderr.write.bind(process.stderr);
let _skipStack = false;
process.stderr.write = (chunk, ...rest) => {
  const t = String(chunk);
  if (t.includes('PartialReadError')) { _skipStack = true; return true; }
  if (_skipStack && /^\s+at /.test(t)) return true;
  _skipStack = false;
  return _write(chunk, ...rest);
};
const config = loadConfig();
// Env overrides (never commit .env)
if (process.env.MINEBUD_SERVER_HOST) config.server.host = process.env.MINEBUD_SERVER_HOST;
if (process.env.MINEBUD_SERVER_PORT) config.server.port = Number(process.env.MINEBUD_SERVER_PORT);
if (process.env.MINEBUD_BOT_USERNAME) config.bot.username = process.env.MINEBUD_BOT_USERNAME;
if (process.env.MINEBUD_AUTH) config.bot.auth = process.env.MINEBUD_AUTH;
if (process.env.MINEBUD_OWNER_USERNAME) config.owner.usernames = [process.env.MINEBUD_OWNER_USERNAME];
if (process.env.MINEBUD_ALLOW_BOTS === 'true') config.server.allowBotAccountsConfirmed = true;
if (process.env.MINEBUD_SERVER_PASSWORD) config.serverAuth = { password: process.env.MINEBUD_SERVER_PASSWORD };
if (process.env.MINEBUD_AI_ENDPOINT) config.ai.endpoint = process.env.MINEBUD_AI_ENDPOINT;
if (process.env.MINEBUD_AI_MODEL) config.ai.model = process.env.MINEBUD_AI_MODEL;

const memory = new Memory(process.env.MINEBUD_DB ?? 'data/minebud.db');
console.log(`[MineBud] memory backend: ${memory.backend}`);
const minebud = new MineBud(config, memory);
startDashboard({ minebud, memory, config, port: Number(process.env.MINEBUD_DASHBOARD_PORT ?? 3737) });
if (config.server.host) minebud.connect();
// Dusra bot dost (optional, default band — phone load badhta hai)
if (process.env.MINEBUD_SECOND_BOT_USERNAME && config.server.host) {
  const cfg2 = structuredClone(config); cfg2.bot.username = process.env.MINEBUD_SECOND_BOT_USERNAME;
  const mem2 = new Memory(process.env.MINEBUD_DB2 ?? 'data/minebud2.db');
  const bud2 = new MineBud(cfg2, mem2); bud2.connect();
  console.log('[MineBud] dusra bot dost start:', cfg2.bot.username);
}
else console.log('[MineBud] No server configured yet. Set MINEBUD_SERVER_HOST + MINEBUD_ALLOW_BOTS=true (only if server permits bots). Dashboard is running.');
process.on('SIGINT', () => { minebud.stop(); memory.close(); process.exit(0); });
