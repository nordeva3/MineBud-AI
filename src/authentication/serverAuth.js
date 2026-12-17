/** Cracked-server login plugin (AuthMe-style) prompt detection.
 * Pure helpers, unit-tested. The password comes only from the owner's
 * environment (MINEBUD_SERVER_PASSWORD) — never from chat, never committed. */

export function detectAuthPrompt(text) {
  if (!text) return null;
  const t = String(text).toLowerCase();
  if (/\/(register|reg)\b/.test(t) || /register (with|using|yourself)/.test(t)) return 'register';
  if (/\/(login|l)\b/.test(t) || /log ?in (with|using)/.test(t) || /please log ?in/.test(t)) return 'login';
  return null;
}

export function authCommand(kind, password) {
  if (!password) return null;
  if (kind === 'register') return `/register ${password} ${password}`;
  if (kind === 'login') return `/login ${password}`;
  return null;
}
