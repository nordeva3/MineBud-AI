/**
 * Extract { username, message } from server-formatted chat lines.
 *
 * Mineflayer's 'chat' event only fires for vanilla "<name> message"
 * format. Most SMPs (Purpur/Paper + chat plugin) use custom formats like
 * "[VIP] Prince_Plays » kha ho" — those never reach the 'chat' event, so
 * the bot looks deaf even though the command parser is fine. This helper
 * recognises the common formats from the raw 'messagestr' line.
 *
 * It only extracts; the caller must still run the owner check
 * (isOwner) before acting, so a stranger's line is never obeyed.
 */
const NAME = '([A-Za-z0-9_]{3,16})';

const PATTERNS = [
  // Whispers: "Prince_Plays whispers to you: kha ho"
  new RegExp(`^${NAME} whispers?(?: to you)?:\\s*(.+)$`),
  // Essentials-style whisper: "[Prince_Plays -> me] kha ho"
  new RegExp(`^\\[${NAME} -> me\\]\\s*(.+)$`),
  new RegExp(`^From ${NAME}:\\s*(.+)$`),
  // Vanilla: "<Prince_Plays> kha ho"
  new RegExp(`^<${NAME}>\\s*(.+)$`),
  // Rank/prefix + name + separator:
  // "[VIP] Prince_Plays » kha ho", "[Owner] Prince_Plays: kha ho",
  // "Prince_Plays » kha ho", "Prince_Plays: kha ho"
  new RegExp(`^(?:\\[[^\\]]{1,32}\\]\\s*){0,3}${NAME}\\s*(?:»|›|:|\\|)\\s*(.+)$`),
];

export function extractChat(text) {
  const t = String(text ?? '').trim();
  if (!t) return null;
  for (const re of PATTERNS) {
    const m = t.match(re);
    if (m) return { username: m[1], message: m[2].trim() };
  }
  return null;
}
