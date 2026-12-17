/**
 * Persistent memory. Uses node:sqlite when available (Node >=22.5),
 * otherwise a JSON file with the same API (Termux safety net).
 * Facts carry source + time; assumptions are labelled, never stored as facts.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { dirname } from 'node:path';

export class Memory {
  constructor(path = 'data/minebud.db') {
    this.path = path;
    mkdirSync(dirname(path) || '.', { recursive: true });
    this.db = null; this.jsonPath = path.replace(/\.db$/, '') + '.json'; this.data = null;
    try {
      const { DatabaseSync } = process.getBuiltinModule ? process.getBuiltinModule('node:sqlite') : {};
      if (DatabaseSync) {
        this.db = new DatabaseSync(path);
        this.db.exec(`CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT);
          CREATE TABLE IF NOT EXISTS places(name TEXT PRIMARY KEY, x REAL,y REAL,z REAL,note TEXT,ts INTEGER);
          CREATE TABLE IF NOT EXISTS tasks(id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT, detail TEXT, status TEXT, ts INTEGER);
          CREATE TABLE IF NOT EXISTS chat_log(id INTEGER PRIMARY KEY AUTOINCREMENT, who TEXT, text TEXT, ts INTEGER);`);
      }
    } catch { this.db = null; }
    if (!this.db) {
      this.data = existsSync(this.jsonPath) ? JSON.parse(readFileSync(this.jsonPath, 'utf8'))
        : { kv: {}, places: {}, tasks: [], chat: [] };
    }
  }
  get backend() { return this.db ? 'sqlite' : 'json-fallback'; }
  #save() { if (!this.db) writeFileSync(this.jsonPath, JSON.stringify(this.data, null, 2)); }
  set(key, value) {
    const v = JSON.stringify(value);
    if (this.db) this.db.prepare('INSERT INTO kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').run(key, v);
    else { this.data.kv[key] = value; this.#save(); }
  }
  get(key, fallback = null) {
    if (this.db) { const r = this.db.prepare('SELECT v FROM kv WHERE k=?').get(key); return r ? JSON.parse(r.v) : fallback; }
    return key in this.data.kv ? this.data.kv[key] : fallback;
  }
  rememberPlace(name, pos, note = '') {
    const ts = Date.now();
    if (this.db) this.db.prepare('INSERT INTO places(name,x,y,z,note,ts) VALUES(?,?,?,?,?,?) ON CONFLICT(name) DO UPDATE SET x=excluded.x,y=excluded.y,z=excluded.z,note=excluded.note,ts=excluded.ts')
      .run(name, pos.x, pos.y, pos.z, note, ts);
    else { this.data.places[name] = { ...pos, note, ts }; this.#save(); }
  }
  getPlace(name) {
    if (this.db) return this.db.prepare('SELECT name,x,y,z,note,ts FROM places WHERE name=?').get(name) ?? null;
    const p = this.data.places[name]; return p ? { name, ...p } : null;
  }
  listPlaces() {
    if (this.db) return this.db.prepare('SELECT name,x,y,z,note,ts FROM places ORDER BY name').all();
    return Object.entries(this.data.places).map(([name, p]) => ({ name, ...p }));
  }
  logTask(kind, detail, status) {
    const ts = Date.now();
    if (this.db) this.db.prepare('INSERT INTO tasks(kind,detail,status,ts) VALUES(?,?,?,?)').run(kind, detail, status, ts);
    else { this.data.tasks.push({ kind, detail, status, ts }); this.#save(); }
  }
  listTasks(limit = 50) {
    if (this.db) return this.db.prepare('SELECT kind,detail,status,ts FROM tasks ORDER BY id DESC LIMIT ?').all(limit);
    return [...this.data.tasks].reverse().slice(0, limit);
  }
  logChat(who, text) {
    const ts = Date.now();
    if (this.db) this.db.prepare('INSERT INTO chat_log(who,text,ts) VALUES(?,?,?)').run(who, text, ts);
    else { this.data.chat.push({ who, text, ts }); this.#save(); }
  }
  recentChat(limit = 30) {
    if (this.db) return this.db.prepare('SELECT who,text,ts FROM chat_log ORDER BY id DESC LIMIT ?').all(limit).reverse();
    return this.data.chat.slice(-limit);
  }
  exportAll() {
    return { exportedAt: new Date().toISOString(), backend: this.backend,
      home: this.get('home'), places: this.listPlaces(), tasks: this.listTasks(200), chat: this.recentChat(200) };
  }
  backup(dest) {
    if (this.db) { this.db.exec('PRAGMA wal_checkpoint(FULL)'); copyFileSync(this.path, dest); }
    else writeFileSync(dest, JSON.stringify(this.exportAll(), null, 2));
    return dest;
  }
  close() { try { this.db?.close(); } catch {} }
}
