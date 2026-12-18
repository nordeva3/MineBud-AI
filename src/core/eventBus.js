/** Internal event bus: modules bina tight coupling ke baat karein. */
export class EventBus {
  #handlers = new Map(); #history = [];
  on(event, fn) { (this.#handlers.get(event) ?? this.#handlers.set(event, []).get(event)).push(fn); return () => this.off(event, fn); }
  off(event, fn) { const a = this.#handlers.get(event) ?? []; const i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); }
  emit(event, data = {}) {
    this.#history.push({ event, ts: Date.now() }); if (this.#history.length > 100) this.#history.shift();
    for (const fn of this.#handlers.get(event) ?? []) { try { fn(data); } catch {} }
  }
  history() { return [...this.#history]; }
}
