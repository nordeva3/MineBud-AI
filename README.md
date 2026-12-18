# MineBud AI

An Android-first autonomous AI Minecraft teammate with natural conversation, independent gameplay, persistent memory and multiplayer support.

**Version **0.9.0** — Target (verified 2026-12-17):** Minecraft Java **1.21.1** (protocol 767), Fabric Loader 0.20.1 for the owner's client, Java 25 for the owner's client, Android 16 phone, Node.js >= 22 bot runtime (Termux).

> Status: **v0.5.0 — full build, locally verified.** Bot joined a disposable Paper 1.21.1 server, answered Hinglish status, saved memory, ignored strangers, collected 4 oak logs on command, followed the owner, and served the dashboard API (2026-12-17). Not yet verified: real phone (Termux) benchmark, Microsoft-account login, public server. See `docs/ROADMAP.md`.

## What MineBud will be
- A separate legitimate Minecraft account with its own inventory, health and hunger, joining only servers that permit automated bot accounts.
- Friendly, cooperative personality; understands Hindi, Hinglish and English text chat.
- Hybrid brain: deterministic survival controller + goal planner + local language model + SQLite memory + validated structured actions. The LLM never executes arbitrary code.
- Runs on the phone (Termux + Node.js), independent of the Minecraft launcher/rendering process.

## Verified foundation
- Mineflayer 4.39.1 (MIT) lists **1.21.1 in its tested versions**; `minecraft-data` reports protocol **767** for 1.21.1. Checked locally 2026-12-17, not assumed.
- Research on 5 reference repositories: `docs/REPOSITORY_RESEARCH.md` (licences checked; no code copied from repos without a licence).

## Quick start
```bash
node --version   # >= 22
npm install
npm test         # 16 unit tests
MINEBUD_SERVER_HOST=<server> MINEBUD_OWNER_USERNAME=<your in-game name> MINEBUD_ALLOW_BOTS=true npm start
# dashboard: http://127.0.0.1:3737
```
Android/Termux setup: `docs/ANDROID_SETUP.md`. Only set MINEBUD_ALLOW_BOTS=true for servers that permit bot accounts.

## Safety rules
- Only join servers that permit bot accounts. No auth/CAPTCHA/anti-cheat bypass.
- Never commit passwords, Microsoft tokens or API keys. `.env` is git-ignored.
- Every AI action passes a schema + safety gate before execution.
