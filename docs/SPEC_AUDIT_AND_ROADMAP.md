# MineBud AI — Master Spec (1-45) Audit & Roadmap
Date: 2026-12-18. Statuses: VERIFIED (test evidence), IMPLEMENTED (code+unit test, phone live pending),
EXPERIMENTAL, BLOCKED (needs owner/device/server), NOT STARTED.

## Verified (local Paper 1.21.1 / unit tests)
- Connection offline-mode, owner-only chat/whisper, Hinglish parser, follow/come/stay/stop,
  collect, memory places, dashboard API, auth register/login handling, chat-format fallback
  (rank prefix, no-separator SuperCraft), teleport owner-only, permissions, action gate.

## Implemented (unit-tested, phone live-test pending)
- Movement: pathfinder terrain, follow distance setting, stuck recovery, patrol, explore.
- Chat: har message reply, personality/settings (autonomy/reply/chat/follow distance), Gemini optional.
- Survival: health/food, auto-eat, armor, tools durability report, danger/night alert, death help.
- Mining/crafting: Hindi collect, strip mine, craft, smelt furnace, auto gear, chest deposit.
- Building: starter/modern/medieval/tower blueprints, mob farm, bridge, torch, material check.
- Farming: harvest+replant pro, plant, fish, hunt.
- World: area/biome report, places, distance, players, time, ping.
- Brain: planner, quests, diary report, notifications history, learning stats.
- Team: friends (baat only), optional second bot, multi-agent roles module.
- Gameplay: villager trade list, enchant, potion, redstone plans, nether safety gate.
- Memory: SQLite, backup export, settings/plugins persisted.
- Dashboard: buttons, voice (Chrome), text command, status/system/notifications API.
- Security: owner-only, rate pacing, secret hidden prompt, audit/task log, emergency stop.
- Plugins: registry with license/compat notes, enable/disable list.

## Experimental / Blocked
- Elytra, mount, pet, boss prep: EXPERIMENTAL (needs in-game items + live test).
- Schematic import, full world map: NOT STARTED (heavy for phone).
- Native APK: NOT STARTED (separate milestone, spec khud kehta hai).
- GitHub Actions CI: BLOCKED (owner ko Actions/Project scope grant karna hai, issue #4).
- Phone benchmark: BLOCKED (owner Termux test, issue #2).
- Prismarine Viewer: BLOCKED phone par (native canvas), desktop only.
- Mineflayer Builder: BLOCKED (op/creative + destructive), use nahi hoga.

## Dependency compatibility (checked)
mineflayer 4.39.1 (1.21.1 testedVersions me), pathfinder 2.4.5, armor-manager 2.0.1,
auto-eat 5.0.3, collectblock 1.6.0, vec3 0.1.10 — sab MIT, npm registry se.
Node >=22. No auth/anti-cheat bypass. Bots sirf wahi server jahan allowed ho.

## Roadmap
P0: phone live verify (login, hello, follow, collect) -> benchmark -> v1.0.0
P1: dashboard settings editor UI, chest search index, base profiles, mission queue UI
P2: elytra/mount/pet live modules, multi-bot coordination live, native APK soch

## V3 Expansion (46-70)
IMPLEMENTED: context reply, goals, resource ledger, recipe knowledge base,
personality profiles, dimension memory, analytics, version check, custom workflows,
event bus automation, protected items, diagnostics.
EXPERIMENTAL: schematic import, village intelligence live, Discord/REST integrations
(optional, owner permission bina band), voice TTS.
Edge cases: auth kick par reconnect band, stuck recovery, chat pacing, PartialReadError
filter, wrong-password hint, spawn protection me kaam fail report — sab log hote hain.
