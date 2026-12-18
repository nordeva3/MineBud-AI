/** Owner settings: autonomy, personality, reply style, follow distance. */
export const DEFAULT_SETTINGS = { autonomy:'high', personality:'dost', responseMode:'casual', chatFrequency:'normal', followDistance:2 };
export function getSettings(memory) { return { ...DEFAULT_SETTINGS, ...(memory.get('settings') ?? {}) }; }
export function setSetting(memory, key, value) {
  const s = getSettings(memory); s[key] = value; memory.set('settings', s); return s;
}
export function settingsLine(memory) {
  const s = getSettings(memory);
  return `Settings dost: autonomy=${s.autonomy}, personality=${s.personality}, reply=${s.responseMode}, chat=${s.chatFrequency}, follow distance=${s.followDistance} block.`;
}
