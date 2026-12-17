/**
 * Local LLM adapter (Ollama / OpenAI-compatible HTTP on the phone).
 * The model only PROPOSES a structured action JSON; the safety gate decides.
 * If no model is reachable, returns null and deterministic behaviour continues.
 */
export function parseModelAction(text) {
  if (!text) return null;
  const m = String(text).match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const obj = JSON.parse(m[0]);
    if (typeof obj.action !== 'string') return null;
    return { action: obj.action, args: obj.args ?? {}, reply: typeof obj.reply === 'string' ? obj.reply.slice(0, 240) : null };
  } catch { return null; }
}

export async function askLocalModel({ endpoint, model, message, state, timeoutMs = 20000, fetchImpl = fetch }) {
  if (!endpoint || !model) return null;
  const prompt = `You are MineBud, a friendly Minecraft teammate. Reply ONLY with JSON: {"action":"chat|follow|come|stay|stop|go_home|collect|status|remember_place","args":{},"reply":"short Hinglish reply"}. For collect args={"count":N,"item":"oak_log"}. Never invent completed actions. State: ${JSON.stringify(state)}. Owner said: ${message}`;
  try {
    const res = await fetchImpl(endpoint.replace(/\/$/, '') + '/api/chat', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ model, stream: false, messages: [{ role: 'user', content: prompt }] }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return parseModelAction(data?.message?.content ?? data?.choices?.[0]?.message?.content);
  } catch { return null; }
}
