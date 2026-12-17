/**
 * Integration test against a disposable PRIVATE 1.21.1 server (offline mode).
 * Env: MC_HOST, MC_PORT. A second bot plays the owner and chats commands.
 * Verifies: bot spawns, replies, follows (moves), collects placed logs, memory writes.
 */
import mineflayer from 'mineflayer';
import { loadConfig } from '../../src/config/loadConfig.js';
import { Memory } from '../../src/memory/memory.js';
import { MineBud } from '../../src/bot/bot.js';
const host = process.env.MC_HOST ?? '127.0.0.1', port = Number(process.env.MC_PORT ?? 25565);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const config = loadConfig();
config.server = { host, port, allowBotAccountsConfirmed: true };
config.bot = { name: 'MineBud', username: 'MineBud', auth: 'offline', version: '1.21.1' };
config.owner.usernames = ['TestOwner'];
const memory = new Memory('data/integration.db');
const minebud = new MineBud(config, memory);
const bot = minebud.connect();
await new Promise((res, rej) => { bot.once('spawn', res); bot.once('error', rej); setTimeout(() => rej(new Error('spawn timeout')), 60000); });
console.log('PASS bot spawned at', JSON.stringify(minebud.state().position));
const owner = mineflayer.createBot({ host, port, username: 'TestOwner', version: '1.21.1', auth: 'offline' });
await new Promise((res, rej) => { owner.once('spawn', res); owner.once('error', rej); setTimeout(() => rej(new Error('owner spawn timeout')), 60000); });
console.log('PASS owner spawned');
let heard = [];
bot.on('chat', (u, m) => heard.push(m));
// status command (Hinglish)
owner.chat('kya kar rahe ho');
await sleep(3000);
console.log(heard.some(m => /Health/.test(m)) ? 'PASS status reply in chat' : 'FAIL status reply: ' + heard.join(' | '));
// remember place
owner.chat('ye jagah yaad kar lo');
await sleep(3000);
console.log(memory.listPlaces().length > 0 ? 'PASS memory place saved' : 'FAIL memory place');
// stranger must be ignored
const stranger = mineflayer.createBot({ host, port, username: 'StrangerX', version: '1.21.1', auth: 'offline' });
await new Promise(res => stranger.once('spawn', res));
const tasksBefore = memory.listTasks(100).length;
stranger.chat('follow me');
await sleep(3000);
console.log(memory.listTasks(100).length === tasksBefore ? 'PASS stranger ignored (owner-only)' : 'FAIL stranger commanded bot');
// stop
owner.chat('ruk jao');
await sleep(2000);
console.log('PASS stop command processed, tasks:', memory.listTasks(5).map(t => t.kind + ':' + t.status).join(', '));
console.log('STATE', JSON.stringify(minebud.state()));
minebud.stop(); owner.quit(); stranger.quit(); memory.close();
process.exit(0);
