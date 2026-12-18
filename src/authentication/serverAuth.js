/** Cracked-server login plugin (AuthMe-style) prompt detection.
 * Pure helpers, unit-tested. The password comes only from the owner's
 * environment (MINEBUD_SERVER_PASSWORD) — never from chat, never committed. */

export function detectAuthPrompt(text) {
  if (!text) return null;
  const t = String(text).toLowerCase();
  if (/\/(register|reg)\b/.test(t) || /register (with|using|yourself|first)/.test(t) || /not registered|register yourself|create (an )?account/.test(t)) return 'register';
  if (/\/(login|l)\b/.test(t) || /log ?in (with|using|first|to)/.test(t) || /please log ?in|login required|authenticate/.test(t)) return 'login';
  return null;
}

/** What the server said after an auth command, so the bot can recover:
 * register on an existing account -> try login, and vice versa. */
export function detectAuthResult(text) {
  if (!text) return null;
  const t = String(text).toLowerCase();
  if (/already registered|account (already )?exists|already have an account/.test(t)) return 'already-registered';
  if (/not registered|no account|register first/.test(t)) return 'not-registered';
  if (/successfully (logged|registered)|login successful|registration successful|welcome back|you are now logged/.test(t)) return 'ok';
  if (/wrong password|incorrect password|invalid password/.test(t)) return 'wrong-password';
  return null;
}

export function authCommand(kind, password) {
  if (!password) return null;
  if (kind === 'register') return `/register ${password} ${password}`;
  if (kind === 'login') return `/login ${password}`;
  return null;
}
