/** Connection lifecycle: state, backoff, failure classification. */
export const ConnState = { IDLE:'idle', CONNECTING:'connecting', AUTHENTICATING:'authenticating', ONLINE:'online', RECONNECTING:'reconnecting', STOPPED:'stopped', FAILED:'failed' };
export function backoffMs(attempt) { return Math.min(30000, 2000 * 2 ** Math.max(0, attempt - 1)); }
export function classifyDisconnect(reason = '') {
  const r = String(reason).toLowerCase();
  if (/wrong password|incorrect password|invalid password/.test(r)) return { kind:'wrong-credentials', permanent:true, hint:'Password galat hai — sahi registered password dalo.' };
  if (/banned|blacklisted/.test(r)) return { kind:'banned', permanent:true, hint:'Server ne ban kiya hai, reconnect nahi hoga.' };
  if (/server is full|full server/.test(r)) return { kind:'server-full', permanent:false, hint:'Server full hai, thodi der baad try hoga.' };
  if (/outdated|version|protocol/.test(r)) return { kind:'version-mismatch', permanent:true, hint:'Version match nahi — bot 1.21.1 hai, server check karo.' };
  if (/timeout|timed out/.test(r)) return { kind:'timeout', permanent:false, hint:'Connection timeout, dobara try hoga.' };
  if (/econnrefused|enotfound|network|socket/.test(r)) return { kind:'unavailable', permanent:false, hint:'Server nahi mila, address/port check karo.' };
  return { kind:'unknown', permanent:false, hint:'Disconnect hua, reconnect try hoga.' };
}
