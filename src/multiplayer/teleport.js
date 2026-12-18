/** Teleport-request handling for plugin servers (EssentialsX-style tpa).
 * SECURITY: only the exact owner username may teleport to the bot.
 * Anyone else's request is ignored (never accepted). */
export function detectTeleportRequest(text, ownerUsernames = []) {
  const t = String(text ?? '');
  const isRequest = /(teleport|\btpa\b)/i.test(t) && /(request|wants|tpaccept|accept)/i.test(t);
  if (!isRequest) return null;
  for (const owner of ownerUsernames) {
    // owner name must appear as a whole word in the request message
    const re = new RegExp('(^|[^A-Za-z0-9_])' + owner.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^A-Za-z0-9_]|$)');
    if (re.test(t)) return { from: owner, accept: true };
  }
  return { from: null, accept: false };
}
export function teleportCommand(ownerUsername) {
  return `/tpa ${ownerUsername}`;
}
