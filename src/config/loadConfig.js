import { readFileSync } from 'node:fs';

export function validateConfig(cfg) {
  const errors = [];
  if (cfg?.bot?.version !== '1.21.1') errors.push(`bot.version must be "1.21.1" (got ${cfg?.bot?.version})`);
  if (!cfg?.bot?.username) errors.push('bot.username is required');
  const port = cfg?.server?.port;
  if (!Number.isInteger(port) || port < 1 || port > 65535) errors.push('server.port must be 1-65535');
  const attempts = cfg?.safety?.maxReconnectAttempts;
  if (!Number.isInteger(attempts) || attempts < 0 || attempts > 20) errors.push('safety.maxReconnectAttempts must be 0-20 (bounded reconnect)');
  return errors;
}

export function loadConfig(path = new URL('../../config/default.json', import.meta.url)) {
  const cfg = JSON.parse(readFileSync(path, 'utf8'));
  const errors = validateConfig(cfg);
  if (errors.length) throw new Error('Invalid config:\n- ' + errors.join('\n- '));
  return cfg;
}
