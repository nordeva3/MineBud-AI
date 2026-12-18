import test from 'node:test'; import assert from 'node:assert/strict';
import { askGemini, buildGeminiPrompt } from '../../src/ai/gemini.js';
test('bina key ke null (deterministic brain chalega)', async () => {
  assert.equal(await askGemini({ apiKey: '', message: 'hi', state: {} }), null);
});
test('Gemini jawab action JSON me parse hota hai', async () => {
  const fakeFetch = async (url, opts) => {
    assert.ok(url.includes('generativelanguage.googleapis.com'));
    assert.equal(opts.headers['x-goog-api-key'], 'test-key');
    return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: '{"action":"follow","args":{},"reply":"Aa raha hoon dost!"}' }] } }] }) };
  };
  const out = await askGemini({ apiKey: 'test-key', message: 'mere saath chalo', state: { health: 20 }, fetchImpl: fakeFetch });
  assert.equal(out.action, 'follow');
  assert.ok(out.reply.includes('dost'));
});
test('quota/error par null, bot rukta nahi', async () => {
  const out = await askGemini({ apiKey: 'k', message: 'hi', state: {}, fetchImpl: async () => ({ ok: false }) });
  assert.equal(out, null);
});
test('prompt me owner ki baat aur haalat hai', () => {
  const p = buildGeminiPrompt('ghar banao', { health: 18, food: 15 });
  assert.ok(p.includes('ghar banao') && p.includes('18'));
});
