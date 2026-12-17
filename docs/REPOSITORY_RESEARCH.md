# Repository Research — Phase 1 (checked 2026-12-17 via GitHub API)

Target changed by owner on 2026-12-17: **Minecraft 1.21.1** (not 26.3).

| Repository | Exists | Language | Licence | Latest commit | MC target | Verdict for MineBud |
|---|---|---|---|---|---|---|
| NiharP43/minecraft-ai-companion | yes | TypeScript | **none** | 2026-08-14 Initial public release | 1.21.11 (pinned) | Ideas only (safety-gated planning, deterministic+model hybrid). **No code copy — no licence.** |
| danbyumagic/MCSmartBot | yes | TypeScript | **none** (LICENSES folder, no SPDX) | 2026-08-25 demo media | Paper/Spigot 1.21.x profiles | Ideas only (goal-driven, SQLite memory, dashboard). **No code copy.** |
| Yudiiee/Ai-Companion-Bot | yes | Java (Fabric mod) | GPL-2.0 | 2026-10-07 v1.9.0 | **26.3 only**, needs Carpet | Wrong architecture for 1.21.1 + separate account (server-side fake players). Feature ideas only; GPL code not copied into this MIT repo. |
| Mioduu/MinecraftAIAgent | yes | JavaScript | MIT (repo) / ISC (package.json) — inconsistent | 2026-11-01 README | Mineflayer-supported versions | Closest stack (Mineflayer + Ollama local LLM). Licence inconsistency => treat as reference, write our own code. |
| machi47/MCAIT | yes | docs only | **none** | 2026-01-25 design philosophy | 1.21.4 Fabric client-mod plan | No code exists (README/docs only). Design ideas only. |

## Dependencies observed
- Mineflayer 4.37.1–4.39.0, mineflayer-pathfinder 2.4.5, mineflayer-collectblock 1.6.0, vec3, zod, better-sqlite3 (native — risky on Termux/Android, see architecture), OpenAI SDK / Claude Agent SDK / Ollama.
- Node >= 20–22 required by all Mineflayer projects; Mineflayer 4.39.1 itself requires Node >= 22.

## Verified compatibility (our own check, 2026-12-17)
- Installed `mineflayer@4.39.1` + `mineflayer-pathfinder@2.4.5` locally: install OK (92 packages).
- `mineflayer/lib/version.js` testedVersions **includes 1.21.1**; latest supported 26.1, oldest 1.8.8.
- `minecraft-data('1.21.1')` => protocol **767**, dataVersion 3955.
- Conclusion: **1.21.1 is a first-class Mineflayer target.** (26.3 would NOT have been: latest supported is 26.1.)

## Limitations / risks found
1. Two of five repos have no licence; one is docs-only; one is 26.3-only. None can be forked as-is for this project.
2. `better-sqlite3` is a native module — Termux builds can fail. Prefer Node's built-in `node:sqlite` (verify in Phase 3) or a pure-JS store.
3. Local LLM + Minecraft client + bot on one 8 GB phone: a 7B model (as in MinecraftAIAgent) is unrealistic alongside the game. Plan: small model (1–3B, quantized) or deterministic-first with LLM only for chat/planning. Benchmark in Phase 3, promise nothing before that.
4. Microsoft auth for the bot's separate account uses device-code flow; token cache must stay on-device.
5. Servers may ban bots: only join servers that explicitly permit automated accounts.
