# Changelog

## 0.9.0
- Permission levels (owner/trusted/unknown), anti-griefing protected areas + block budget
- Explainable decisions, chat rate limiter, resource reserves, stuck detection, performance modes
- Audit log, requirements traceability doc. 52/52 tests

## 0.8.0
- Autonomous brain (observe-plan-prioritize), learning success-rates, idle look-around
- Expansion: fishing, hunting, planting, loot categories, durability warnings, world awareness
- Death recovery record, scheduler, project manager, plugin registry, simulation, version compare
- Custom SMP chat-format fallback, owner-only teleport, piche spelling fix
- 49/49 unit tests
All notable changes. Format: Keep a Changelog. Versioning: Semantic Versioning.

## [0.7.0] - 2026-12-18
### Added (advanced pack, no cheats)
- MLG water-bucket fall safety, shield equip, combo PvP (strafe + crit jumps, creeper back-off, retreat-and-heal).
- Diamond strip-mining with lava/danger stop + torch placing + mine memory.
- Auto gear progression (wood -> stone -> iron, shield, bucket), chest deposit, bridging, parkour/sprint/door movement.
- Commands: combo pvp, diamond dhundo, gear banao, chest me rakho, bridge banao, advance mode.
- 28/28 unit tests.

## [0.6.0] - 2026-12-18
### Added
- Real-player reactions: hurt/low-health/death/owner-joined chat, Hinglish small talk.
- PvP skill: equips best weapon/armor, chases and fights hostile mobs or owner-commanded target; never attacks owner; no cheat mechanics.
- Commands: ghar banao (build), pvp/lado/usko maro, bachao (defend), kheti, khana khao, explore; kha ho status fix.
- 23/23 unit tests.

## [0.5.0] - 2026-12-17
### Added
- Full bot: Mineflayer 1.21.1 client, owner-only Hinglish/Hindi/English chat, follow/come/stay/stop/go-home.
- Skills: collect/mine, eat, farm, build starter shelter, explore, craft, sleep; autonomous survival goals.
- SQLite memory (JSON fallback) with places/tasks/chat, export + backup.
- Local LLM adapter (Ollama-compatible); deterministic parser first; safety gate on every action.
- Mobile dashboard (local web UI + API) with emergency stop.
- Verified on disposable Paper 1.21.1 server: spawn, status reply, memory, stranger ignored, collect 4 oak logs, follow movement, dashboard API. 16/16 unit tests.
### Known issues
- Prismarine PartialReadError warning on Paper registry packet (non-fatal, bot works).
- Phone/Termux benchmark, Microsoft login and public-server test pending (owner device/account).
- GitHub Actions + Project board pending owner scope grant (issue #4).

## [Unreleased]
### Added
- Phase 1: repository structure, research report, architecture, roadmap.
- Core: Hinglish/Hindi/English command parser, action schema + safety gate, config loader, unit tests.
