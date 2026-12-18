/** Config validation — galat config par saaf error, chup-chaap crash nahi. */
export function validateConfig(cfg) {
  const errors = [], warnings = [];
  if (!cfg?.bot?.username || !/^[A-Za-z0-9_]{3,16}$/.test(cfg.bot.username))
    errors.push('bot.username 3-16 chars (letters/numbers/_) hona chahiye');
  if (!cfg?.server?.host) errors.push('server.host missing hai');
  if (cfg?.server?.port != null && (cfg.server.port < 1 || cfg.server.port > 65535))
    errors.push('server.port 1-65535 ke beech hona chahiye');
  if (cfg?.server?.version && cfg.server.version !== '1.21.1')
    warnings.push(`server.version ${cfg.server.version} hai; verified target 1.21.1 hai`);
  if (!cfg?.owner?.usernames?.length)
    warnings.push('owner usernames khaali hain — bot kisi ki baat nahi manega (fail closed)');
  if (cfg?.bot?.auth && !['offline', 'microsoft'].includes(cfg.bot.auth))
    errors.push('bot.auth sirf offline ya microsoft ho sakta hai');
  return { ok: errors.length === 0, errors, warnings };
}
export function serverProfileKey(host, port) {
  return `${String(host).toLowerCase()}:${port ?? 25565}`;
}
