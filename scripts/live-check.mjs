// Live check: local Paper server par bot + owner dono join karke asal chat test
import mineflayer from 'mineflayer';
import { MineBud } from '../src/bot/bot.js';
import { loadConfig } from '../src/config/loadConfig.js';

const cfg = loadConfig();
cfg.server = { host: '127.0.0.1', port: 25599, version: '1.21.1', allowBotAccountsConfirmed: true };
cfg.bot.username = 'Striker_Rin';
cfg.owner.usernames = ['Prince_Plays'];
const { Memory } = await import('../src/memory/memory.js');
const bud = new MineBud(cfg, new Memory('/tmp/minebud-live.db'));
bud.connect();
const owner = mineflayer.createBot({ host: '127.0.0.1', port: 25599, username: 'Prince_Plays', auth: 'offline', version: '1.21.1' });
const replies = [];
owner.on('chat', (u, m) => { if (u === 'Striker_Rin') { replies.push(m); console.log('BOT REPLY:', m); } });
await new Promise(r => owner.once('spawn', r));
await new Promise(r => setTimeout(r, 3000));
for (const msg of ['kha ho', 'hello', 'mere piche aao', 'ruko', 'tpa accept karo']) {
  console.log('OWNER:', msg);
  owner.chat(msg);
  await new Promise(r => setTimeout(r, 4000));
}
console.log('TOTAL REPLIES:', replies.length);
console.log(replies.some(r => /oak log/i.test(r)) ? 'FAIL: oak spam ab bhi hai' : 'OK: oak spam nahi');
owner.quit(); bud.stop?.();
process.exit(0);
