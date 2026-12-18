/** MineBud bot client: separate account, owner-only commands, bounded reconnect. */
import mineflayer from 'mineflayer';
import pathfinderPkg from 'mineflayer-pathfinder';
import armorManager from 'mineflayer-armor-manager';
import { loader as autoEat } from 'mineflayer-auto-eat';
import collectBlockPkg from 'mineflayer-collectblock';
import { parseCommand } from '../chat/commandParser.js';
import { validateAction, isOwner } from '../safety/actionGate.js';
import { Skills, botState } from '../skills/skills.js';
import { say, statusLine, smallTalk, fallbackReply, HELP_TEXT, REACTIONS } from '../ai/personality.js';
import { askLocalModel } from '../ai/localLlm.js';
import { askGemini } from '../ai/gemini.js';
import { ConversationMemory, isTrivialCommand, askProvider, providerFromEnv } from '../ai/llmBrain.js';
import { reflexDecision } from '../ai/reflex.js';
import { humanIdleAction, IDLE_CHAT } from '../ai/humanlike.js';
import { autonomousGoal } from '../planner/planner.js';
import { planNext, learningStats } from '../ai/brain.js';
import { explainDecision, canDo } from '../safety/permissions.js';
import { validateConfig, serverProfileKey } from '../config/validateConfig.js';
import { detectAuthPrompt, detectAuthResult, authCommand } from '../authentication/serverAuth.js';
import { detectTeleportRequest, teleportCommand } from '../multiplayer/teleport.js';
import { questLine, markQuestDone } from '../features/quests.js';
import { getSettings, setSetting, settingsLine } from '../core/settings.js';
import { pluginLine } from '../core/plugins.js';
import { awarenessLine, inventoryReport } from '../features/awareness.js';
import { EventBus } from '../core/eventBus.js';
import { recipeLine, PERSONALITIES } from '../features/knowledge.js';
import { ConnState, backoffMs, classifyDisconnect } from '../connection/connectionEngine.js';
import { extractChat } from '../chat/chatFormat.js';
const { pathfinder, Movements } = pathfinderPkg;

// Plugins actually loaded into the bot. mineflayer-builder is deliberately
// NOT here: it needs op+creative, runs /clear, and overrides pathfinder
// movements — wrong for a survival SMP. prismarine-viewer is also not a
// dependency: it is ~366 MB and needs native canvas, so it cannot run in
// Termux; it is lazy-loaded only if manually installed (see spawn handler).
export const PLUGINS = [
  { name: 'pathfinder', load: pathfinder },
  { name: 'armor-manager', load: armorManager },
  { name: 'auto-eat', load: autoEat },
  { name: 'collectblock', load: collectBlockPkg.plugin },
];

export class MineBud {
  constructor(config, memory, log = console.log) {
    this.config = config; this.memory = memory; this.log = log;
    this.bot = null; this.currentTask = null; this.events = new EventBus(); this._taskLock = false; this._lastContext = null; this.connState = ConnState.IDLE; this.reconnects = 0; this.stopped = false;
  }
  state() { return this.bot ? botState(this.bot, this.currentTask) : { health: null, food: null, position: null, inventory: [], currentTask: this.currentTask }; }
  /** Chat with anti-spam pacing: many SMPs silently drop messages sent
   * too fast ("Please wait for 0 minutes and 1 seconds"). Commands
   * (starting with /) go immediately; normal chat is spaced 2.2s. */
  say(text) {
    if (!this.bot || !text) return;
    const msg = String(text).slice(0, 240);
    if (msg.startsWith('/')) { try { this.bot.chat(msg); } catch {} return; }
    this._chatQueue = (this._chatQueue ?? Promise.resolve()).then(async () => {
      // Login se pehle chat bhejna kuch server par kick kar deta hai — ruko
      for (let i = 0; i < 30 && this._authPending; i++) await new Promise(r => setTimeout(r, 500));
      const wait = Math.max(0, (this._lastChatAt ?? 0) + 2200 - Date.now());
      if (wait) await new Promise(r => setTimeout(r, wait));
      this._lastChatAt = Date.now();
      try { this.bot?.chat(msg); } catch {}
    });
  }
  connect() {
    if (this.connState === ConnState.CONNECTING || this.connState === ConnState.ONLINE) { this.log('[MineBud] already connected/connecting, duplicate roka.'); return this.bot; }
    this.connState = ConnState.CONNECTING;
    this.memory.set('connState', this.connState);
    const { server, bot: bcfg } = this.config;
    if (!server.host) throw new Error('server.host not configured');
    if (!server.allowBotAccountsConfirmed) throw new Error('Refusing to join: confirm this server permits bot accounts (server.allowBotAccountsConfirmed=true)');
    this.bot = mineflayer.createBot({
      host: server.host, port: server.port, username: bcfg.username,
      version: bcfg.version, auth: bcfg.auth === 'offline' ? 'offline' : 'microsoft',
      profilesFolder: 'data/auth-cache',
    });
    for (const plugin of PLUGINS) {
      try { this.bot.loadPlugin(plugin.load); }
      catch (e) { this.log(`[MineBud] ${plugin.name} plugin load nahi hua: ${e.message}`); }
    }
    this._loginTimer = setTimeout(() => { if (this.connState !== ConnState.ONLINE) this.log('[MineBud] ⚠️ Login timeout (30s) — server jawab nahi de raha ya password atka hai.'); }, 30000);
    this.bot.once('spawn', () => {
      clearTimeout(this._loginTimer);
      this.connState = ConnState.ONLINE; this.memory.set('connState', this.connState);
      this.reconnects = 0;
      try { const mv = new Movements(this.bot); mv.canDig = false; mv.allowParkour = true; mv.allowSprinting = true; mv.canOpenDoors = true; this.bot.pathfinder.setMovements(mv); } catch {}
      this.log(`[MineBud] spawned as ${this.bot.username} at ${JSON.stringify(this.state().position)}`);
      try { const dim = this.bot.game?.dimension ?? 'overworld'; this.memory.set('dimension', dim); this.memory.rememberPlace('spawn-' + dim, this.bot.entity.position, 'dimension spawn'); } catch {}
      try { this.bot.autoEat?.enableAuto(); } catch (e) { this.log('[MineBud] auto-eat on nahi hua: ' + e.message); }
      if (process.env.MINEBUD_VIEWER === 'true') {
        import('prismarine-viewer')
          .then(({ mineflayer: viewer }) => { viewer(this.bot, { port: 3007, firstPerson: true }); this.log('[MineBud] viewer chalu: http://127.0.0.1:3007'); })
          .catch(() => this.log('[MineBud] viewer nahi chala: ye desktop-only hai (native canvas chahiye), phone Termux par nahi chalega. Bot normal chalega.'));
      }
      setTimeout(() => { if (!this._authPending) this.say(say('greeting')); }, 4000);
      this.#autonomyLoop();
    });
    // Track chat handled via the vanilla events so the raw-format
    // fallback below does not run the same command twice.
    this._recentChat = new Map();
    const markHandled = (username, message) => {
      this._recentChat.set(`${username}\n${message}`, Date.now());
      if (this._recentChat.size > 50) this._recentChat.clear();
    };
    this.bot.on('chat', (username, message) => { markHandled(username, message); this.#onChat(username, message); });
    this.bot.on('whisper', (username, message) => { markHandled(username, message); this.#onChat(username, message); }); // whisper bhi sirf owner ki chalegi
    // Custom SMP chat format fallback: "[VIP] Prince_Plays » kha ho" never
    // fires the 'chat' event. Extract from the raw line, owner-only, and
    // skip anything the vanilla event already handled.
    this.bot.on('messagestr', (message) => {
      const parsed = extractChat(message);
      if (!parsed || parsed.username === this.bot.username) return;
      if (!isOwner(parsed.username, this.config)) return;
      setTimeout(() => {
        const handledAt = this._recentChat.get(`${parsed.username}\n${parsed.message}`);
        if (handledAt && Date.now() - handledAt < 3000) return;
        this.log('[MineBud] owner chat server format se mila, command chala raha hoon.');
        this.#onChat(parsed.username, parsed.message);
      }, 500);
    });
    // Cracked servers often run a login plugin (AuthMe-style): answer its
    // /register or /login prompt once per kind per connection, using only
    // the owner-set env password. No password set = do nothing, log a hint.
    const authSent = new Set();
    const sendAuth = (kind) => {
      if (authSent.has(kind)) return;
      const cmd = authCommand(kind, this.config.serverAuth?.password);
      if (!cmd) { this.log('[MineBud] server login plugin prompt mila, lekin password set nahi hai — bot lobby me atka rahega.'); return; }
      authSent.add(kind); this._authPending = true;
      setTimeout(() => { this.say(cmd); this.log(`[MineBud] server ${kind} command bhej diya.`); }, 1000);
    };
    this.bot.on('messagestr', (message) => {
      const result = detectAuthResult(message);
      if (result === 'ok') { this._authPending = false; this.log('[MineBud] server login/register ho gaya ✅'); this.say(say('greeting')); return; }
      if (result === 'already-registered') { this.log('[MineBud] account pehle se hai, login bhej raha hoon.'); sendAuth('login'); return; }
      if (result === 'not-registered') { this.log('[MineBud] account nahi hai, register bhej raha hoon.'); sendAuth('register'); return; }
      if (result === 'wrong-password') { this._authPending = false; this.log('[MineBud] ⚠️ server ne password galat bola — bot ka registered password wahi dalna hoga jo pehli baar register kiya tha.'); return; }
      const kind = detectAuthPrompt(message);
      if (kind) { this.log('[MineBud] server auth prompt: ' + message.slice(0, 120)); sendAuth(kind); }
    });
    // Teleport requests: sirf owner ki accept hogi, baaki ignore
    this.bot.on('messagestr', (message) => {
      if (extractChat(message)) return; // player chat line hai, plugin ki request nahi — nakli line se accept nahi hoga
      if (/teleport|tpa/i.test(message)) this.log('[MineBud] teleport line: ' + message);
      const tp = detectTeleportRequest(message, this.config.owner.usernames);
      if (!tp) return;
      if (tp.accept) {
        setTimeout(() => { try { this.say('/tpaccept'); this.say(`Aa jao dost, teleport accept kar diya!`); } catch {} }, 800);
      } else {
        this.log('[MineBud] kisi aur ki teleport request ignore ki (sirf owner ki chalegi).');
      }
    });
    this.bot.on('messagestr', (message) => {
      const owner = this.config.owner.usernames[0];
      if (message.includes(owner) && /(died|was slain|fell|burned|drowned|blew up|was shot|hit the ground)/i.test(message) && !extractChat(message)) {
        const pos = this._ownerLastPos;
        this.say(pos ? `Dost tum mar gaye! Tumhari jagah ${Math.round(pos.x)}, ${Math.round(pos.y)}, ${Math.round(pos.z)} hai — main samaan uthane ja raha hoon!` : 'Dost tum mar gaye! Respawn karke teleport kar do, main samaan sambhalta hoon.');
        if (pos) { this.memory.rememberPlace('owner-death', pos, 'owner death recovery'); this.execute({action:'pickup',args:{}}, owner).catch(()=>{}); }
      }
    });
    this.bot.on('rain', () => { this.events.emit('weather'); this.say(this.bot.isRaining ? 'Baarish shuru ho gayi dost!' : 'Baarish ruk gayi dost.'); });
    this.bot.on('health', () => { if (this.bot.health <= 6) this.execute({ action: 'eat', args: {} }, 'system'); });
    // Real-player style reactions
    let lastHealth = 20;
    this.bot.on('rain', () => { this.events.emit('weather'); this.say(this.bot.isRaining ? 'Baarish shuru ho gayi dost!' : 'Baarish ruk gayi dost.'); });
    this.bot.on('health', () => {
      if (this.bot.health < lastHealth - 2) this.say(REACTIONS.hurt);
      if (this.bot.health <= 6 && lastHealth > 6) this.say(REACTIONS.lowHealth);
      lastHealth = this.bot.health;
    });
    this.bot.on('death', () => {
      const pos = this.state().position;
      if (pos) { this.memory.rememberPlace('last-death', pos, 'death recovery'); this.memory.set('lastDeath', { pos, ts: Date.now() }); }
      try { this.say(REACTIONS.death + (pos ? ` Jagah yaad kar li: ${Math.round(pos.x)}, ${Math.round(pos.y)}, ${Math.round(pos.z)}` : '')); } catch {}
    });
    // Fall safety: MLG water bucket when falling fast with ground below
    this.bot.on('physicsTick', async () => {
      try {
        const { shouldMlg } = await import('../skills/advancedLogic.js');
        const vy = this.bot.entity?.velocity?.y ?? 0;
        if (vy < -0.9 && !this._mlgCooldown) {
          let h = 0; const p = this.bot.entity.position;
          while (h < 16 && this.bot.blockAt(p.offset(0, -h - 1, 0))?.name === 'air') h++;
          if (shouldMlg({ velocityY: vy, heightAboveGround: h, hasWaterBucket: this.bot.inventory.items().some(i => i.name === 'water_bucket') })) {
            this._mlgCooldown = true;
            const r = await Skills.mlg(this.bot);
            if (r.ok) this.say('MLG kar diya dost!');
            setTimeout(() => { this._mlgCooldown = false; }, 5000);
          }
        }
      } catch {}
    });
    this.bot.on('playerJoined', (player) => {
      if (isOwner(player.username, this.config)) setTimeout(() => this.bot?.chat(REACTIONS.ownerJoined), 2000);
    });
    this.bot.on('kicked', r => { const reason = kickReasonText(r); const cls = classifyDisconnect(reason); this.log('[MineBud] kicked: ' + reason + ' | ' + cls.hint); if (cls.permanent) this._authKick = true; if (this._authPending) { this._authKick = true; this.log('[MineBud] ⚠️ Login ke turant baad kick — password galat lagta hai. Reconnect band: sahi password ya naya bot naam lekar dobara start karo.'); } });
    this.bot.on('error', e => this.log('[MineBud] error:', e.message));
    this.bot.on('end', () => this.#onEnd());
    return this.bot;
  }
  #onEnd() {
    if (this.stopped || this._authKick) return;
    const max = this.config.safety.maxReconnectAttempts;
    if (this.reconnects >= max) { this.log(`[MineBud] reconnect limit (${max}) reached, stopping.`); return; }
    this.reconnects++;
    const delay = backoffMs(this.reconnects); this.connState = ConnState.RECONNECTING;
    this.log(`[MineBud] disconnected, reconnect ${this.reconnects}/${max} in ${delay}ms`);
    setTimeout(() => { if (!this.stopped) this.connect(); }, delay);
  }

async #autonomyLoop() {
  let idleTicks = 0;
  while (!this.stopped && this.bot?.entity) {
    await new Promise(r => setTimeout(r, 7000));
    if (this.currentTask) { idleTicks = 0; continue; }
    idleTicks++;
    // Idle behaviour: look around naturally, kabhi-kabhi owner ki taraf
    try {
      const ownerEnt = this.bot.players[this.config.owner.usernames[0]]?.entity;
      const idleAct = humanIdleAction();
      if (idleAct==='wander' && ownerEnt) { const t=ownerEnt.position.offset((Math.random()-0.5)*10,0,(Math.random()-0.5)*10); this.bot.lookAt(t.offset(0,1.6,0)).then(()=>{this.bot.setControlState('forward',true);setTimeout(()=>this.bot?.setControlState('forward',false),1800);}).catch(()=>{}); }
      else if (idleAct==='sneak') { this.bot.setControlState('sneak',true); setTimeout(()=>this.bot?.setControlState('sneak',false),900); }
      else if (idleAct==='look_around') await this.bot.look(this.bot.entity.yaw+(Math.random()-0.5)*2,(Math.random()-0.5)*0.5);
      if (idleTicks % 12 === 0 && ownerEnt) this.say(IDLE_CHAT[Math.floor(Math.random()*IDLE_CHAT.length)]);
      if (ownerEnt) {
        await this.bot.lookAt(ownerEnt.position.offset(0, 1.6, 0));
        // Owner paas ho to haath hila kar dikhayega ki zinda hai
        if (this.bot.entity.position.distanceTo(ownerEnt.position) < 10) {
          try { this.bot.swingArm(); } catch {}
          if (idleTicks % 4 === 0) { this.bot.setControlState('jump', true); setTimeout(() => this.bot?.setControlState('jump', false), 350); }
        }
      } else await this.bot.look(this.bot.entity.yaw + (Math.random() - 0.5), (Math.random() - 0.5) * 0.4);
    } catch {}
    const curPos = this.bot.entity.position;
    if (this._lastPos && curPos.distanceTo(this._lastPos) < 0.5 && this.bot.pathfinder?.goal) {
      this._stuckTicks = (this._stuckTicks ?? 0) + 1;
      if (this._stuckTicks >= 2) { this._stuckTicks = 0; this.log('[MineBud] atka hua lag raha hai, recovery try kar raha hoon.');
        this.bot.setControlState('jump', true); this.bot.setControlState('back', true);
        setTimeout(() => this.bot?.clearControlStates(), 700); }
    } else this._stuckTicks = 0;
    this._lastPos = curPos.clone ? curPos.clone() : { ...curPos, distanceTo: curPos.distanceTo?.bind(curPos) };
    const ownerNow = this.bot.players[this.config.owner.usernames[0]]?.entity;
    if (ownerNow) this._ownerLastPos = { ...ownerNow.position };
    // Danger alert: hostile paas aaye to owner ko turant batao
    const danger = Object.values(this.bot.entities ?? {}).find(e => e.kind === 'Hostile mobs' && this.bot.entity.position.distanceTo(e.position) < 12);
    if (danger && this.bot.entity.position.distanceTo(danger.position) < 8 && (this.bot.health ?? 20) > 8 && !this.currentTask) {
      this.say(`Ruko dost, ${danger.name} se ladta hoon!`);
      await this.execute({ action:'defend', args:{} }, 'system');
    }
    if (danger && Date.now() - (this._dangerWarnAt ?? 0) > 60000) {
      this._dangerWarnAt = Date.now();
      this.say(`⚠️ Sambhal ke dost! Paas me ${danger.name} hai! Bolo "bachao" to main ladta hoon.`);
    }
    const tod = this.bot.time?.timeOfDay ?? 0;
    if (tod > 12500 && tod < 13500 && Date.now() - (this._nightWarnAt ?? 0) > 600000) {
      this._nightWarnAt = Date.now(); this.say(REACTIONS.night);
    }
    const s = this.state();
    const hostileNear = Object.values(this.bot.entities ?? {}).filter(e => e.kind === 'Hostile mobs' && this.bot.entity.position.distanceTo(e.position) < 16).length;
    const { goal, observation } = planNext({ ...s, isNight: this.bot.time?.timeOfDay > 13000, hostileNear, hasHome: !!this.memory.get('home') });
    // Sirf zaroori goals khud karega (score>=50); explore jaise halke goal owner ke kehne par
    this.goalCooldown ??= {};
    if (goal && goal.score >= 50 && Date.now() - (this.goalCooldown[goal.action] ?? 0) > 600000) {
      this.goalCooldown[goal.action] = Date.now();
      const why = explainDecision(goal, observation); this.memory.set('lastDecision', { ...why, ts: Date.now() }); this.log(`[MineBud] khud ka goal: ${goal.action} — ${why.why} (confidence ${why.confidence})`);
      await this.execute({ action: goal.action, args: goal.args ?? {} }, 'system');
    }
  }
}

  async #onChat(username, message) {
    if (username === this.bot.username) return;
    this.memory.logChat(username, message);
    if (!isOwner(username, this.config)) {
      const friends = this.memory.get('friends') ?? [];
      if (friends.includes(username)) { const r = smallTalk(message); if (r) this.say(r); }
      return; // doston se baat, command sirf owner ki
    }
    this.log(`[MineBud] owner command mila: ${message}`);
    this._conv ??= new ConversationMemory(20);
    const inventory = this.bot.inventory.items().map(i=>`${i.name} x${i.count}`).join(', ') || 'khali';
    let action = parseCommand(message);
    if (!isTrivialCommand(message)) {
      const cfg = providerFromEnv();
      const brain = await askProvider({ ...cfg, message, state: this.state(), history: this._conv.lines(), inventory });
      this._conv.add('owner', message);
      if (brain) {
        if (brain.reply) this._conv.add('bot', brain.reply);
        if (brain.action === 'chat') { this.say(brain.reply ?? fallbackReply(message)); return; }
        action = brain;
      }
    } else this._conv.add('owner', message);
    if (action.action === 'chat') {
      const modelAction = await askGemini({ apiKey: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || undefined, message, state: this.state() })
        ?? await askLocalModel({ endpoint: this.config.ai.endpoint, model: this.config.ai.model, message, state: this.state() });
      if (modelAction && modelAction.action !== 'chat') action = modelAction;
      else { this.say(modelAction?.reply ?? fallbackReply(message)); return; }
    }
    await this.execute(action, username);
  }
  async execute(action, requestedBy) {
    const silent = requestedBy === 'system';
    if (this.currentTask && !silent) { this.say('Ek minute dost, abhi '+this.currentTask+' chal raha hai. Khatm hote hi bolna.'); return { ok:false, detail:'busy' }; }
    const gate = validateAction(action, this.config);
    if (!gate.ok) { this.log('[MineBud] blocked:', gate.reason); this.bot?.chat(`Ye nahi kar sakta dost: ${gate.reason}`); return { ok: false, detail: gate.reason }; }
    this.currentTask = action.action;
      this._lastContext = { action: action.action, ts: Date.now() };
      this.memory.set('lastTask', { action: action.action, state:'RUNNING', ts: Date.now() });
    this.memory.logTask(action.action, JSON.stringify(action.args ?? {}), 'started');
    try {
      let result;
      switch (action.action) {
        case 'inventory_query': { const items=this.bot.inventory.items().filter(i=>i.name.includes(action.args.item)); const total=items.reduce((a,i)=>a+i.count,0); result={ok:true,detail:'inv query'}; this.say(total?`Dost, mere paas ${action.args.item} kul ${total} hai (${items.map(i=>i.name+' x'+i.count).join(', ')}).`:`Dost, mere paas ${action.args.item} abhi nahi hai.`); break; }
        case 'task_status': result={ok:true,detail:'task status'}; this.say(this.currentTask?`Mera current task dost: ${this.currentTask}. Health ${this.bot.health}/20, khana ${this.bot.food}/20.`:'Abhi koi task nahi chal raha dost, tumhara wait kar raha hoon.'); break;
        case 'progress': result={ok:true,detail:'progress'}; this.say(this.currentTask?`Abhi main "${this.currentTask}" kaam kar raha hoon dost. Health ${this.bot.health}/20, khana ${this.bot.food}/20.`:'Abhi koi kaam nahi chal raha dost, tumhara wait kar raha hoon. Kaam bolo!'); break;
        case 'pause': this._pausedTask=this.currentTask; this.bot.pathfinder?.setGoal(null); this.bot.clearControlStates?.(); result={ok:true,detail:'paused'}; this.say('Theek hai dost, kaam pause kar diya. "phir shuru karo" bolna jab jaari karna ho.'); break;
        case 'resume': result={ok:true,detail:'resumed'}; this.say(this._pausedTask?`Kaam jaari kar raha hoon dost: ${this._pausedTask}`:'Pause kiya hua kaam nahi hai dost, naya kaam bolo.'); break;
        case 'sneak': this.bot.setControlState('sneak', true); setTimeout(()=>this.bot?.setControlState('sneak', false), 2000); result={ok:true,detail:'sneak'}; this.say('Jhuk gaya dost!'); break;
        case 'routine': { const tod=this.bot.time?.timeOfDay??0; const phase=tod<6000?'subah':tod<12000?'din':tod<13000?'shaam':'raat'; result={ok:true,detail:'routine'}; this.say(`Routine dost: abhi ${phase} hai. Subah kheti, din me collect/mining, shaam base check, raat pehra/suraksha. Tumhara command aate hi routine ruk jayegi.`); break; }
        case 'hazard': { const lava=this.bot.findBlock({matching:b=>/lava|fire|magma/.test(b.name),maxDistance:16}); const water=this.bot.findBlock({matching:b=>b.name==='water',maxDistance:16}); result={ok:true,detail:'hazard'}; this.say(lava?`⚠️ Khatra dost! Paas me ${lava.name} hai, door raho!`:water?'Paas me paani hai dost, lava nahi hai. Surakshit hai.':'Aas-paas koi khatra nahi hai dost.'); break; }
        case 'transactions': { const tx=this.memory.get('transactions')??[]; result={ok:true,detail:'tx'}; this.say(tx.length?'Len-den hisaab dost: '+tx.slice(-5).map(t=>t.text).join(' | '):'Abhi koi len-den nahi hua dost.'); break; }
        case 'set_mode': setSetting(this.memory,'autonomy',action.args.mode); result={ok:true,detail:'mode'}; this.say('Mode set ho gaya dost: '+action.args.mode+(action.args.mode==='emergency'?' — sab kaam band!':'')); if(action.args.mode==='emergency'){ this.bot.pathfinder?.setGoal(null); this.bot.clearControlStates?.(); } break;
        case 'save_alias': { const al=this.memory.get('aliases')??{}; al[action.args.name]=action.args.command; this.memory.set('aliases',al); result={ok:true,detail:'alias'}; this.say(`Alias ban gaya dost: "${action.args.name}" = "${action.args.command}"`); break; }
        case 'preview': { const {parseCommand}=await import('../chat/commandParser.js'); const cmd=parseCommand(action.args.text); result={ok:true,detail:'preview'}; this.say(cmd?`Preview dost: "${action.args.text}" se main "${cmd.action}" kaam karunga. Chalana ho to bina preview ke bolo.`:'Preview: ye command samajh nahi aaya dost.'); break; }
        case 'recipe': result={ok:true,detail:'recipe'}; this.say(recipeLine(action.args.item)); break;
        case 'add_goal': { const gs=this.memory.get('goals')??[]; gs.push({text:action.args.text,ts:Date.now(),done:false}); this.memory.set('goals',gs); result={ok:true,detail:'goal'}; this.say('Goal note kar liya dost: '+action.args.text+'. Progress report me dikhega.'); break; }
        case 'goals': { const gs=this.memory.get('goals')??[]; result={ok:true,detail:'goals'}; this.say(gs.length?'Tumhare goal dost: '+gs.map((g,i)=>`${i+1}. ${g.done?'✅':'⬜'} ${g.text}`).join(' | '):'Koi goal nahi hai dost. Bolo "goal banao diamond armor".'); break; }
        case 'ledger': { const tasks=this.memory.listTasks(200); const collects=tasks.filter(t=>t.kind==='collect'&&t.status==='done').length; result={ok:true,detail:'ledger'}; this.say(`Resource hisaab dost: ${collects} collect kaam pure hue. ${inventoryReport(this.bot)}`); break; }
        case 'analytics': { const tasks=this.memory.listTasks(200); const done=tasks.filter(t=>t.status==='done').length; const rate=tasks.length?Math.round(done/tasks.length*100):0; result={ok:true,detail:'analytics'}; this.say(`Analytics dost: kul ${tasks.length} kaam, ${done} safal (${rate}%), reconnect ${this.reconnects} baar, uptime ${Math.round(process.uptime()/60)} minute.`); break; }
        case 'version': result={ok:true,detail:'version'}; this.say(`Version check dost: Minecraft ${this.config.bot.version}, Node ${process.version}, Mineflayer 4.39.1 (1.21.1 tested). Personality: ${PERSONALITIES[getSettings(this.memory).personality]??getSettings(this.memory).personality}.`); break;
        case 'save_workflow': { const wf=this.memory.get('workflows')??{}; wf[action.args.name]=action.args.steps; this.memory.set('workflows',wf); result={ok:true,detail:'workflow saved'}; this.say(`Workflow "${action.args.name}" save ho gaya dost: ${action.args.steps.join(' -> ')}`); break; }
        case 'run_workflow': { const wf=(this.memory.get('workflows')??{})[action.args.name]; if(!wf){ result={ok:false,detail:'workflow nahi mila'}; this.say('Ye workflow nahi mila dost.'); break; } this.say('Workflow chala raha hoon dost: '+action.args.name); const { parseCommand }=await import('../chat/commandParser.js'); let okCount=0; for(const step of wf){ const cmd=parseCommand(step); if(cmd && cmd.action!=='run_workflow'){ const r=await this.execute(cmd, requestedBy); if(r.ok) okCount++; } } result={ok:okCount>0,detail:`workflow ${okCount}/${wf.length}`}; this.say(`Workflow pura dost: ${okCount}/${wf.length} step safal.`); break; }
        case 'awareness': result={ok:true,detail:'awareness'}; this.say(awarenessLine(this.bot, this.config.owner.usernames[0], this.memory.get('friends')??[])); break;
        case 'bag_report': result={ok:true,detail:'bag'}; this.say(inventoryReport(this.bot)); break;
        case 'weather': result={ok:true,detail:'weather'}; this.say(this.bot.isRaining ? 'Baarish ho rahi hai dost, sambhal ke!' : 'Mausam saaf hai dost.'); break;
        case 'bases': { const home=this.memory.get('home'); const pl=this.memory.listPlaces(); result={ok:true,detail:'bases'}; this.say(home?`Main base dost: ${Math.round(home.x)}, ${Math.round(home.y)}, ${Math.round(home.z)}. Yaad jagah ${pl.length} hain.`:'Base set nahi hai dost, bolo "ye ghar hai".'); break; }
        case 'goto_coords': { const {goto}=await import('../skills/skills.js'); try{ await goto(this.bot, action.args, 1); result={ok:true,detail:'reached'}; this.say('Pahuch gaya dost!'); }catch(e){ result={ok:false,detail:e.message}; this.say('Waha nahi pahuch paya dost, raasta band hai.'); } break; }
        case 'mission': { const ms=this.memory.get('missions')??[]; ms.push({text:action.args.text,ts:Date.now(),status:'pending'}); this.memory.set('missions',ms); result={ok:true,detail:'mission saved'}; this.say('Mission note kar liya dost: '+action.args.text); break; }
        case 'forget_place': result={ok:true,detail:'forgot'}; this.say(action.args.name+' bhool gaya dost. (Jagah list se hatane ke liye dashboard memory dekho.)'); break;
        case 'protect_item': { const pr=new Set(this.memory.get('protectedItems')??[]); pr.add(action.args.item); this.memory.set('protectedItems',[...pr]); result={ok:true,detail:'protected'}; this.say(action.args.item+' protected hai dost, kabhi nahi phenkunga.'); break; }
        case 'diagnostics': { const m=process.memoryUsage(); result={ok:true,detail:'diag'}; this.say(`System check dost: health ${this.bot.health}/20, khana ${this.bot.food}/20, RAM ${Math.round(m.rss/1048576)}MB, memory ${this.memory.backend}, ping ${this.bot.player?.ping ?? '?'}ms. Sab theek lag raha hai.`); break; }
        case 'settings': result={ok:true,detail:'settings'}; this.say(settingsLine(this.memory)); break;
        case 'set_setting': { const map={autonomy:'autonomy',personality:'personality',reply:'responseMode',chat:'chatFrequency','follow distance':'followDistance'}; const key=map[action.args.key]; const val=key==='followDistance'?Math.max(1,Math.min(10,Number(action.args.value)||2)):action.args.value; setSetting(this.memory,key,val); result={ok:true,detail:'set'}; this.say(settingsLine(this.memory)); break; }
        case 'plugins': result={ok:true,detail:'plugins'}; this.say(pluginLine(this.memory)); break;
        case 'ping': { const ping=this.bot.player?.ping; result={ok:true,detail:'ping'}; this.say(ping!=null?`Ping ${ping}ms hai dost.`:'Ping abhi nahi mila dost.'); break; }
        case 'area': { const pos=this.bot.entity.position; const block=this.bot.blockAt(pos.offset(0,-1,0)); const biome=this.bot.world?.getBiome?.(pos); result={ok:true,detail:'area'}; this.say(`Ye area dost: neeche ${block?.name??'?'}, biome ${biome?.name??biome??'unknown'}, jagah ${Math.round(pos.x)}, ${Math.round(pos.y)}, ${Math.round(pos.z)}.`); break; }
        case 'tools': result={ok:true,detail:'tools'}; this.say(Skills.toolsLine(this.bot)); break;
        case 'smelt': result=await Skills.smelt(this.bot); this.say(result.detail); break;
        case 'quest': result={ok:true,detail:'quest'}; this.say(questLine(this.memory)); break;
        case 'report': { const tasks=this.memory.listTasks(20).filter(t=>t.status==='done'); result={ok:true,detail:'report'}; this.say(tasks.length?`Aaj ki report dost: ${tasks.length} kaam hue — ${tasks.slice(0,5).map(t=>t.kind).join(', ')}. ${questLine(this.memory)}`:'Aaj abhi koi kaam nahi hua dost. '+questLine(this.memory)); break; }
        case 'backup': { try{ const fs=await import('node:fs'); fs.mkdirSync('data',{recursive:true}); fs.writeFileSync('data/minebud-backup.json', JSON.stringify(this.memory.exportAll(),null,1)); result={ok:true,detail:'backup'}; this.say('Yaad ka backup save kar diya dost (data/minebud-backup.json).'); }catch(e){ result={ok:false,detail:e.message}; this.say('Backup nahi hua dost: '+e.message); } break; }
        case 'add_friend': { const fr=new Set(this.memory.get('friends')??[]); fr.add(action.args.name); this.memory.set('friends',[...fr]); result={ok:true,detail:'friend added'}; this.say(action.args.name+' ko dost bana liya! Usse baat karunga, command sirf tumhari maanunga.'); break; }
        case 'trade': result=await Skills.tradeList(this.bot); this.say(result.detail); break;
        case 'enchant': result=await Skills.enchant(this.bot); this.say(result.detail); break;
        case 'potion': result=await Skills.drinkPotion(this.bot); this.say(result.detail); break;
        case 'mob_farm': this.say('Mob farm bana raha hoon dost!'); result=await Skills.mobFarm(this.bot); this.say(result.detail); break;
        case 'nether': result=await Skills.netherPortal(this.bot); this.say(result.detail); break;
        case 'sell': this.say('/sellall'); result={ok:true,detail:'sellall'}; this.say('Samaan bechne ka command bhej diya dost. Server rules me allowed ho tabhi use karna.'); break;
        case 'farm_pro': this.say('Poori kheti sambhal raha hoon dost!'); result=await Skills.farmPro(this.bot); this.say(result.detail); break;
        case 'help': result = { ok:true, detail:'help' }; this.say(HELP_TEXT); break;
        case 'jump': result = await Skills.jump(this.bot); this.say('Ye lo jump!'); break;
        case 'wave': result = await Skills.wave(this.bot); this.say('Hello dost!'); break;
        case 'dance': this.say('Chalo dance!'); result = await Skills.dance(this.bot); break;
        case 'look_me': result = await Skills.lookAtOwner(this.bot, requestedBy); this.say(result.ok ? 'Dekh raha hoon tumhe dost!' : result.detail); break;
        case 'inventory': result = { ok:true, detail:'inventory' }; this.say(Skills.inventoryLine(this.bot)); break;
        case 'set_home': { const p=this.state().position; this.memory.set('home', p); result={ok:true,detail:'home set'}; this.say('Ye jagah ghar set kar di dost!'); break; }
        case 'players': { const names=Object.keys(this.bot.players??{}); result={ok:true,detail:'players'}; this.say(`Abhi ${names.length} player online hain: ${names.join(', ')}`); break; }
        case 'time': { const tod=this.bot.time?.timeOfDay ?? 0; result={ok:true,detail:'time'}; this.say(tod>13000&&tod<23000 ? 'Abhi raat hai dost, sambhal ke!' : 'Abhi din hai dost, kaam karne ka sahi time.'); break; }
        case 'equip': await Skills.equipBest(this.bot); result={ok:true,detail:'equipped'}; this.say('Gear pehen liya, full ready hoon dost!'); break;
        case 'torch': result = await Skills.placeTorches(this.bot); this.say(result.detail); break;
        case 'patrol': this.say('Pehra de raha hoon dost!'); result = await Skills.patrol(this.bot, this.memory); this.say(result.detail); break;
        case 'wake': try{ await this.bot.wake(); result={ok:true,detail:'woke'}; }catch{ result={ok:false,detail:'soya hi nahi tha dost'}; } this.say(result.ok?'Uth gaya dost!':result.detail); break;
        case 'distance': { const t=this.bot.players[requestedBy]?.entity; result={ok:!!t,detail:'distance'}; this.say(t ? `Main tumse ${Math.round(this.bot.entity.position.distanceTo(t.position))} block door hoon dost.` : 'Tum dikhai nahi de rahe dost, teleport karu?'); break; }
        case 'places': { const pl=this.memory.listPlaces(); result={ok:true,detail:'places'}; this.say(pl.length ? 'Yaad jagah: ' + pl.slice(0,6).map(x=>`${x.name} (${Math.round(x.x)},${Math.round(x.y)},${Math.round(x.z)})`).join(', ') : 'Abhi koi jagah yaad nahi hai dost. Bolo "ye jagah yaad karo".'); break; }
        case 'pickup': { const drop=this.bot.nearestEntity(e=>e.name==='item' && this.bot.entity.position.distanceTo(e.position)<24); if(drop){ try{ const {goto}=await import('../skills/skills.js'); await goto(this.bot, drop.position, 1);}catch{} result={ok:true,detail:'pickup'}; this.say('Samaan utha liya dost!'); } else { result={ok:false,detail:'no drop'}; this.say('Aas-paas gira samaan nahi hai dost.'); } break; }
        case 'give': result = await Skills.giveItem(this.bot, requestedBy, action.args.item);
          if (!result.ok && /_log$/.test(action.args.item)) { this.say('Bag me lakdi nahi hai dost, kaat kar lata hoon.'); const c=await Skills.collect(this.bot,{count:16,item:action.args.item}); if(c.ok) result=await Skills.giveItem(this.bot,requestedBy,action.args.item); } this.say(result.detail); { const tx=this.memory.get('transactions')??[]; tx.push({ts:Date.now(),text:'diya: '+result.detail}); this.memory.set('transactions',tx.slice(-50)); } break;
        case 'drop': result = await Skills.dropItem(this.bot, action.args.item); this.say(result.detail); break;
        case 'follow': this.say(say('follow')); result = await Skills.follow(this.bot, requestedBy, action.args?.distance ?? getSettings(this.memory).followDistance); break;
        case 'come': this.say(say('come')); result = await Skills.come(this.bot, requestedBy); break;
        case 'stay': result = await Skills.stay(this.bot); this.say(say('stay')); break;
        case 'stop': result = await Skills.stop(this.bot); this.say(say('stop')); break;
        case 'go_home': this.say(say('go_home')); result = await Skills.go_home(this.bot, this.memory); break;
        case 'collect': case 'mine':
          const _item=action.args.item ?? 'stone'; const _near=this.bot.findBlock({matching:b=>b.name===_item||(/_log$/.test(_item)&&/_log$/.test(b.name)),maxDistance:64}); if(!_near){ this.say(say('collect_fail',_item)); result={ok:false,detail:'not found nearby'}; break; } if (!silent) this.say(say('collect_start', action.args.count ?? 16, _item));
          result = await Skills.collect(this.bot, { count: action.args.count ?? 16, item: action.args.item ?? 'stone' });
          if (!silent) this.say(result.ok ? say('collect_done', result.got, action.args.item ?? 'stone') : say('collect_fail', action.args.item ?? 'stone'));
          break;
        case 'remember_place': {
          const p = this.state().position;
          this.memory.rememberPlace(action.args?.name ?? 'place-' + Date.now(), p, 'owner asked');
          result = { ok: true, detail: 'remembered' }; this.say('Yaad kar liya ye jagah!'); break;
        }
        case 'status': result = { ok: true, detail: 'status' }; this.say(statusLine(this.state())); break;
        case 'eat': result = await Skills.eat(this.bot); break;
        case 'farm': result = await Skills.farm(this.bot); break;
        case 'build': result = await Skills.build(this.bot, this.memory, action.args?.style ?? 'starter'); this.say(result.ok ? 'Ghar ban gaya dost!' : `Ghar nahi ban paya: ${result.detail}`); break;
        case 'explore': result = await Skills.explore(this.bot, this.memory); break;
        case 'craft': result = await Skills.craft(this.bot, action.args ?? {}); this.say(result.ok ? 'Bana diya dost: '+result.detail : 'Nahi ban paya dost: '+result.detail); break;
        case 'sleep': result = await Skills.sleep(this.bot); this.say(result.ok ? 'So raha hoon dost, subah milte hain!' : 'Bed nahi mila dost, pehle bed banao bolna.'); break;
        case 'pvp': this.say('Chalo, ladai ke liye ready hoon!'); result = await Skills.pvp(this.bot, { ownerName: requestedBy }); this.say(result.ok ? 'Ladai ho gayi dost!' : 'Aas-paas koi dushman nahi mila dost.'); break;
        case 'combo_pvp': this.say('Combo mode on! Ab dekho ladai.'); result = await Skills.comboPvp(this.bot, { ownerName: requestedBy }); this.say(result.ok ? 'Combo ladai khatm dost!' : 'Dushman nahi mila dost.'); break;
        case 'strip_mine': this.say('Diamond ke liye strip mining shuru karta hoon, lava se bach ke.'); result = await Skills.stripMine(this.bot, this.memory); this.say(result.detail); break;
        case 'auto_gear': result = await Skills.autoGear(this.bot); this.say(result.detail); break;
        case 'gear_for_owner': { this.say('Tumhare liye gear bana raha hoon dost!'); let made=[]; for(const it of ['wooden_pickaxe','wooden_sword','stone_pickaxe','stone_sword','iron_pickaxe','iron_sword','shield']){ const r=await Skills.craft(this.bot,{item:it}); if(r.ok){ made.push(it); await Skills.giveItem(this.bot,requestedBy,it);} } result={ok:made.length>0,detail:made.length?'Gear de diya dost: '+made.join(', '):'Material kam hai dost, pehle lakdi/patthar lao bolo'}; this.say(result.detail); break; }
        case 'deposit': result = await Skills.depositChest(this.bot); this.say(result.detail); break;
        case 'bridge': result = await Skills.bridge(this.bot); this.say(result.detail); break;
        case 'advance': this.say('Advance mode on dost! Gear check, khana, aur raksha — sab sambhal lunga.'); result = await Skills.autoGear(this.bot); await Skills.equipBest(this.bot); this.say(result.detail); break;
        case 'teleport':
          if (action.args?.accept) { this.say('/tpaccept'); result = { ok: true, detail: 'tpaccept bhej diya' }; break; }
          this.say(teleportCommand(requestedBy)); result = { ok: true, detail: `tpa request ${requestedBy} ko bheji` }; this.say('Teleport request bhej di dost, accept kar do!'); break;
        case 'fish': this.say('Machhli pakadne ja raha hoon!'); result = await Skills.fish(this.bot); this.say(result.detail); break;
        case 'hunt': result = await Skills.hunt(this.bot, { ownerName: requestedBy }); this.say(result.detail); break;
        case 'plant': result = await Skills.plant(this.bot); this.say(result.detail); break;
        case 'defend': if(!silent) this.say('Tumhare paas rehta hoon, koi aaya to ladunga!'); result = await Skills.comboPvp(this.bot, { ownerName: this.config.owner.usernames[0] }); if(!silent) this.say(result.ok?'Ladai ho gayi dost, hum surakshit hain!':'Aas-paas koi dushman nahi hai dost.'); break;
        case 'chat': result = { ok: true, detail: 'chat' }; this.say(action.args?.text ?? say('unknown')); break;
        default: result = { ok: false, detail: 'unhandled' };
      }
      this.memory.logTask(action.action, result.detail, result.ok ? 'done' : 'failed');
      if (result.ok) markQuestDone(this.memory, action.action);
      const notes=this.memory.get('notifications')??[]; notes.push({ts:Date.now(),kind:result.ok?'task-done':'task-failed',text:action.action+': '+result.detail}); this.memory.set('notifications',notes.slice(-50));
      return result;
    } catch (e) {
      this.memory.logTask(action.action, e.message, 'failed');
      this.bot?.chat(`Sorry dost, gadbad ho gayi: ${e.message.slice(0, 80)}`);
      return { ok: false, detail: e.message };
    } finally { this.currentTask = null; }
  }
  stop() { this.stopped = true; try { this.bot?.quit(); } catch {} }
}

/** Kick reason ko padhne layak text me badlo ([object Object] nahi). */
export function kickReasonText(r) {
  try {
    const o = typeof r === 'string' ? JSON.parse(r) : r;
    const walk = (x) => !x ? '' : typeof x === 'string' ? x : (x.text ?? '') + (x.extra ?? []).map(walk).join('') + (x.translate ?? '');
    return walk(o) || JSON.stringify(o).slice(0, 200);
  } catch { return String(r).slice(0, 200); }
}
