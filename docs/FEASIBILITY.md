# Feasibility / Acceptance Map (updated 2026-12-18)

## Version decision (owner-confirmed)
Master prompt says 26.3, but owner changed target to **1.21.1** on 2026-12-17 and the bot is live
on a real 1.21.1 server (MythicTides). Verified: Mineflayer 4.39.1 supports up to 26.1, NOT 26.3.
No silent substitution: 26.3 would mean no working bot today. Revisit only if Mineflayer adds 26.3.

## Status by area
| Area | Status | Evidence |
|---|---|---|
| Separate account join | DONE (cracked/offline) | Striker_Rin spawned on MythicTides from phone Termux 2026-12-18 |
| Movement/navigation/follow | DONE | local Paper test follow movement; parkour/sprint/doors on |
| Chat Hinglish/Hindi/English | DONE | parser + small talk + custom chat-format fallback; owner-only exact |
| Teleport requests | DONE | owner-only /tpaccept + /tpa command |
| Survival (eat/heal/retreat/MLG) | DONE | unit-tested logic; live combo test pending owner |
| Mining/strip-mine/crafting/gear | DONE | collect verified live locally; strip-mine/auto-gear unit-tested |
| Building/farming | PARTIAL | starter house + blueprint estimates + harvest/plant; big builds need owner materials/time |
| Memory (SQLite) | DONE | places/tasks/chat, export/backup; per-server separation planned |
| Autonomous brain + learning | DONE v0.8 | observe-plan-prioritize loop, success-rate stats, idle look-around |
| PvP/teamwork | DONE (fair) | combo PvP vs hostiles, defend, never owner, no cheats |
| Dashboard | PARTIAL | local web UI + status/goals/learning APIs; native APK not built (not claimed) |
| Local LLM | OPTIONAL | adapter ready; small model phone benchmark pending |
| Multiple teammates | DESIGNED | architecture allows; needs extra permitted accounts |
| Redstone architect | PLANNED | blueprint estimates only so far |
| GitHub Actions/Project | BLOCKED | token scope grant needed from owner (issue #4) |

## Honest limits
- No xray/aimbot/kill-aura/anti-cheat evasion — would ban the account.
- Phone RAM: bot + game together is the real test; dashboard is local web, not a native APK yet.
- Big castles/villages: blueprint + material plan ready, construction takes real in-game time/materials.
