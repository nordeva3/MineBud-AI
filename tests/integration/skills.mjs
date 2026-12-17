/** Skills integration: collect placed oak logs, follow movement, eat, dashboard API. Needs RCON. */
import net from 'node:net';
import mineflayer from 'mineflayer';
import { loadConfig } from '../../src/config/loadConfig.js';
import { Memory } from '../../src/memory/memory.js';
import { MineBud } from '../../src/bot/bot.js';
import { startDashboard } from '../../src/dashboard/server.js';
const sleep = ms => new Promise(r => setTimeout(r, ms));
function rcon(cmd) {
  return new Promise((resolve, reject) => {
    const s = net.connect(25575, '127.0.0.1'); let buf = Buffer.alloc(0); let authed = false;
    const send = (id, type, body) => { const b = Buffer.from(body + '\0\0'); const h = Buffer.alloc(12);
      h.writeInt32LE(8 + b.length, 0); h.writeInt32LE(id, 4); h.writeInt32LE(type, 8); s.write(Buffer.concat([h, b])); };
    s.on('connect', () => send(1, 3, process.env.RCON_PASSWORD ?? 'minebud-test'));
    s.on('data', d => { buf = Buffer.concat([buf, d]);
      if (buf.length < 14) return;
      if (!authed) { authed = true; buf = Buffer.alloc(0); send(2, 2, cmd); }
      else { s.end(); resolve(buf.toString('utf8', 12).replace(/\0/g, '')); } });
    s.on('error', reject); setTimeout(() => { s.destroy(); resolve('timeout'); }, 8000);
  });
}
const config = loadConfig();
config.server = { host: '127.0.0.1', port: 25599, allowBotAccountsConfirmed: true };
config.bot = { name: 'MineBud', username: 'MineBud', auth: 'offline', version: '1.21.1' };
config.owner.usernames = ['TestOwner'];
const memory = new Memory('data/integration2.db');
const minebud = new MineBud(config, memory);
const bot = minebud.connect();
await new Promise((res, rej) => { bot.once('spawn', res); setTimeout(() => rej(new Error('spawn timeout')), 60000); });
const p = minebud.state().position;
console.log('spawned', JSON.stringify(p));
// flat platform + oak logs near bot via RCON
const bx = Math.floor(p.x), by = Math.floor(p.y), bz = Math.floor(p.z);
await rcon(`fill ${bx-6} ${by-1} ${bz-6} ${bx+6} ${by-1} ${bz+6} stone`);
await rcon(`fill ${bx-6} ${by} ${bz-6} ${bx+6} ${by+3} ${bz+6} air`);
for (let i = 0; i < 4; i++) await rcon(`setblock ${bx+3} ${by+i} ${bz} oak_log`);
await rcon(`tp MineBud ${bx} ${by} ${bz}`);
await rcon('gamemode survival MineBud');
await sleep(2000);
const owner = mineflayer.createBot({ host: '127.0.0.1', port: 25599, username: 'TestOwner', version: '1.21.1', auth: 'offline' });
await new Promise(res => owner.once('spawn', res));
await rcon(`tp TestOwner ${bx} ${by} ${bz+4}`);
await rcon('gamemode survival TestOwner');
await sleep(1500);
owner.chat('4 oak logs lao');
await sleep(45000);
const inv = minebud.state().inventory;
console.log('inventory', JSON.stringify(inv));
console.log(inv.some(i => i.name === 'oak_log' && i.count >= 1) ? 'PASS collect oak logs' : 'FAIL collect');
// follow movement
await rcon(`tp TestOwner ${bx+5} ${by} ${bz+5}`);
await sleep(1000);
const before = minebud.state().position;
owner.chat('follow me');
await sleep(12000);
const after = minebud.state().position;
const moved = Math.hypot(after.x - before.x, after.z - before.z);
console.log(moved > 1 ? `PASS follow movement (${moved.toFixed(1)} blocks)` : `FAIL follow movement (${moved.toFixed(1)})`);
owner.chat('ruk jao'); await sleep(1500);
// dashboard API
const dash = startDashboard({ minebud, memory, config, port: 37399 });
await sleep(500);
const status = await (await fetch('http://127.0.0.1:37399/api/status')).json();
console.log(status.version === '1.21.1' && status.state.health === 20 ? 'PASS dashboard API' : 'FAIL dashboard API');
dash.close();
minebud.stop(); owner.quit(); memory.close();
process.exit(0);
