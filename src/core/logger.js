/** Structured logs: time + level + message. Secrets kabhi log nahi hote. */
const SECRET_RE = /(password|token|secret)\s*[:=]\s*\S+/gi;
export function redact(text) { return String(text).replace(SECRET_RE, '$1=[hidden]'); }
export function createLogger(sink = console.log) {
  const log = (level, msg) => sink(`[${new Date().toISOString()}] [${level}] ${redact(msg)}`);
  return { info: m => log('INFO', m), warn: m => log('WARN', m), error: m => log('ERROR', m) };
}
