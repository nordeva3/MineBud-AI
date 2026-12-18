/** Mobile command center: local-only web dashboard (phone browser). */
import { createServer } from 'node:http';
import { planNext, learningStats } from '../ai/brain.js';
import { parseCommand } from '../chat/commandParser.js';

export function startDashboard({ minebud, memory, config, port = 3737 }) {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const json = (obj, code = 200) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
    if (url.pathname === '/api/status') return json({ state: minebud.state(), memoryBackend: memory.backend,
      places: memory.listPlaces(), tasks: memory.listTasks(20), chat: memory.recentChat(20),
      server: config.server.host ? `${config.server.host}:${config.server.port}` : 'not configured', version: config.bot.version });
    if (url.pathname === '/api/action' && req.method === 'POST') {
      let body = ''; for await (const c of req) body += c;
      try {
        const action = JSON.parse(body);
        const owner = config.owner.usernames[0] ?? 'dashboard';
        const result = await minebud.execute(action, owner);
        return json(result);
      } catch (e) { return json({ ok: false, detail: e.message }, 400); }
    }
    if (url.pathname === '/api/chat' && req.method === 'POST') {
      let body = ''; for await (const c of req) body += c;
      try { const { text } = JSON.parse(body); const owner = config.owner.usernames[0] ?? 'dashboard';
        const cmd = parseCommand(String(text ?? ''));
        if (!cmd) return json({ ok:false, detail:'samajh nahi aaya' });
        return json(await minebud.execute(cmd, owner));
      } catch (e) { return json({ ok:false, detail:e.message }, 400); }
    }
    if (url.pathname === '/api/system') { const m=process.memoryUsage(); return json({ uptimeSec:Math.round(process.uptime()), ramMB:Math.round(m.rss/1048576), heapMB:Math.round(m.heapUsed/1048576), node:process.version, notifications:memory.get('notifications')??[], settings:memory.get('settings')??{}, pluginsOff:memory.get('pluginsOff')??[] }); }
    if (url.pathname === '/api/export') return json(memory.exportAll());
    if (url.pathname === '/api/goals') return json({ plan: planNext({ ...minebud.state(), hasHome: !!memory.get('home') }), learning: learningStats(memory.listTasks(200)) });
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(PAGE);
  });
  server.listen(port, '127.0.0.1', () => console.log(`[MineBud] dashboard http://127.0.0.1:${port}`));
  return server;
}
const PAGE = `<!doctype html><meta name=viewport content="width=device-width,initial-scale=1">
<title>MineBud Command Center</title>
<style>body{font-family:system-ui;background:#101820;color:#e8f0e8;margin:16px}button{background:#2e7d32;color:#fff;border:0;border-radius:10px;padding:12px 16px;margin:4px;font-size:16px}button.stop{background:#b71c1c}.card{background:#1a2632;border-radius:14px;padding:14px;margin:10px 0}pre{white-space:pre-wrap}</style>
<h1>🤖 MineBud Command Center</h1>
<div class=card><pre id=status>loading…</pre></div>
<div class=card>
<button onclick="act('follow')">Follow Me</button><button onclick="act('come')">Come Here</button>
<button onclick="act('stay')">Stay Here</button><button onclick="act('go_home')">Return Home</button>
<button onclick="act('status')">Status</button><button class=stop onclick="act('stop')">Emergency Stop</button>
<button onclick="act('quest')">Quest</button><button onclick="act('report')">Report</button>
<button onclick="act('inventory')">Bag</button><button onclick="act('patrol')">Pehra</button>
<button onclick="act('farm_pro')">Kheti</button><button onclick="act('dance')">Dance</button><button onclick="act('pause')">Pause</button><button onclick="act('resume')">Resume</button><button onclick="act('diagnostics')">Health Check</button>
</div>
<div class=card><input id=cmd placeholder="Command likho: mere piche aao" style="width:65%;padding:12px;border-radius:10px;font-size:16px">
<button onclick="sendCmd()">Bhejo</button><button onclick="voice()">🎤 Bolo</button><pre id=voiceOut></pre></div>
<div class=card><h3>Tasks</h3><pre id=tasks></pre><h3>Chat</h3><pre id=chat></pre></div>
<script>
async function refresh(){const d=await(await fetch('/api/status')).json();
 document.getElementById('status').textContent=JSON.stringify(d.state,null,1)+'\nServer: '+d.server+' MC '+d.version+' Memory: '+d.memoryBackend;
 document.getElementById('tasks').textContent=d.tasks.map(t=>t.status+' '+t.kind+' '+t.detail).join('\n');
 document.getElementById('chat').textContent=d.chat.map(c=>c.who+': '+c.text).join('\n');}
async function act(a){await fetch('/api/action',{method:'POST',body:JSON.stringify({action:a,args:{}})});refresh();}
async function sendCmd(){const t=document.getElementById('cmd').value;await fetch('/api/chat',{method:'POST',body:JSON.stringify({text:t})});refresh();}
function voice(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){document.getElementById('voiceOut').textContent='Is browser me voice nahi hai, Chrome use karo.';return;}const r=new SR();r.lang='hi-IN';r.onresult=e=>{const t=e.results[0][0].transcript;document.getElementById('voiceOut').textContent='Suna: '+t;document.getElementById('cmd').value=t;sendCmd();};r.start();}
refresh();setInterval(refresh,3000);
</script>`;
if (import.meta.url === `file://${process.argv[1]}`) console.log('Start via: npm start (dashboard + bot together)');
