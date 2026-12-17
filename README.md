# MineBud AI

An Android-first autonomous AI Minecraft teammate with natural conversation, independent gameplay, persistent memory and multiplayer support.

**Target (verified 2026-12-17):** Minecraft Java **1.21.1** (protocol 767), Fabric Loader 0.20.1 for the owner's client, Java 25 for the owner's client, Android 16 phone, Node.js >= 22 bot runtime (Termux).

> Status: **Phase 1 — repository + research.** No bot has joined a server yet. Nothing in this README claims a feature works until its phase test passes. See `docs/ROADMAP.md`.

## What MineBud will be
- A separate legitimate Minecraft account with its own inventory, health and hunger, joining only servers that permit automated bot accounts.
- Friendly, cooperative personality; understands Hindi, Hinglish and English text chat.
- Hybrid brain: deterministic survival controller + goal planner + local language model + SQLite memory + validated structured actions. The LLM never executes arbitrary code.
- Runs on the phone (Termux + Node.js), independent of the Minecraft launcher/rendering process.

## Verified foundation
- Mineflayer 4.39.1 (MIT) lists **1.21.1 in its tested versions**; `minecraft-data` reports protocol **767** for 1.21.1. Checked locally 2026-12-17, not assumed.
- Research on 5 reference repositories: `docs/REPOSITORY_RESEARCH.md` (licences checked; no code copied from repos without a licence).

## Quick start (Phase 1 core only)
```bash
node --version   # >= 22
npm test         # core unit tests (parser, safety, config)
```
Bot connection arrives in Phase 4. Android setup: `docs/ANDROID_SETUP.md`.

## Safety rules
- Only join servers that permit bot accounts. No auth/CAPTCHA/anti-cheat bypass.
- Never commit passwords, Microsoft tokens or API keys. `.env` is git-ignored.
- Every AI action passes a schema + safety gate before execution.
