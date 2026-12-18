/** Gemini adapter — bot ka AI dimaag (chat samajhna + plan banana).
 * Key sirf phone ke env (GEMINI_API_KEY) se aati hai, kabhi code/log me nahi.
 * Model sirf action JSON propose karta hai; safety gate hi final faisla karta hai.
 * Key na ho ya quota khatm ho to null — deterministic brain chalta rehta hai. */
import { parseModelAction } from './localLlm.js';

export const GEMINI_DEFAULT_MODEL = 'gemini-flash-latest';
const ACTIONS = 'chat|follow|come|stay|stop|go_home|collect|mine|status|remember_place|build|farm|fish|hunt|plant|pvp|combo_pvp|defend|strip_mine|auto_gear|deposit|bridge|advance|teleport|eat|explore|sleep';

export function buildGeminiPrompt(message, state) {
  return [
    'Tum MineBud ho, ek friendly Minecraft teammate bot. Owner Hinglish/Hindi/English me baat karta hai.',
    `Sirf JSON jawab do: {"action":"${ACTIONS}","args":{},"reply":"chhota Hinglish jawab"}`,
    'collect ke liye args={"count":N,"item":"oak_log"}. Baat-cheet ho to action="chat" aur reply me dost jaisa jawab.',
    'Kabhi jhooth mat bolo ki kaam ho gaya. Code ya command mat likho.',
    `Bot ki haalat: health ${state?.health ?? '?'}/20, khana ${state?.food ?? '?'}/20, jagah ${JSON.stringify(state?.position ?? null)}, kaam ${state?.currentTask ?? 'koi nahi'}.`,
    `Owner ne kaha: ${message}`,
  ].join('\n');
}

export async function askGemini({ apiKey, model = GEMINI_DEFAULT_MODEL, message, state, timeoutMs = 20000, fetchImpl = fetch }) {
  if (!apiKey) return null;
  try {
    const res = await fetchImpl(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: buildGeminiPrompt(message, state) }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 300 },
        }),
        signal: AbortSignal.timeout(timeoutMs),
      });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('') ?? '';
    return parseModelAction(text);
  } catch { return null; }
}
