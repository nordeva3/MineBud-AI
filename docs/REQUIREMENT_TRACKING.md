# MB Requirement Tracking (2026-12-18)
Status rule: VERIFIED sirf jab acceptance test asal me pass ho. Baaki IMPLEMENTED/EXPERIMENTAL/UNSUPPORTED saaf likha hai.
| ID | Requirement | Status | Module | Acceptance |
|---|---|---|---|---|
| MB-001 | Separate account auth | VERIFIED (offline) | authentication/ | Striker_Rin join MythicTides |
| MB-002 | Server connection | VERIFIED | bot/ | phone Termux spawn |
| MB-003 | Movement | VERIFIED | skills/ pathfinder | local Paper follow test |
| MB-004 | Owner following | IMPLEMENTED | skills follow | phone in-game test pending |
| MB-005 | Navigation | IMPLEMENTED | pathfinder parkour/doors | phone test pending |
| MB-006 | Chat understanding | IMPLEMENTED | chat/ parser+fallback | 'kha ho' phone reply pending |
| MB-007 | Survival | IMPLEMENTED | brain+skills | unit tests; live pending |
| MB-008 | Mining | VERIFIED (collect) / IMPLEMENTED (strip) | skills | 4 oak logs local; diamond live pending |
| MB-009 | Crafting | IMPLEMENTED | auto-gear | unit tests |
| MB-010 | Building | IMPLEMENTED | shelter+blueprints | live build pending |
| MB-011 | Persistent memory | VERIFIED | memory SQLite | restart persistence local |
| MB-012 | Permissions | IMPLEMENTED | safety/permissions | unit tests |
| MB-013 | World protection | IMPLEMENTED | protected areas+budget | unit tests |
| MB-014 | Android dashboard | IMPLEMENTED (web) | dashboard/ | native APK NOT STARTED |
| MB-015 | Performance manager | IMPLEMENTED | modes config | phone benchmark pending (issue #2) |
| MB-016 | GitHub CI | UNSUPPORTED (blocked) | docs/workflows staged | token scope grant chahiye (issue #4) |
| MB-017 | Recovery | IMPLEMENTED | reconnect, death record, stuck | unit tests |
| MB-018 | Security | IMPLEMENTED | env password, audit, owner-only | secret scan clean |
| MB-019 | Redstone | EXPERIMENTAL | skills/redstone plans | construction live pending |
| MB-020 | Multi-agent | EXPERIMENTAL | role assignment design | extra permitted accounts chahiye |
| MB-021 | 26.3 compatibility | UNSUPPORTED | — | Mineflayer max 26.1 verified; owner target 1.21.1 |
| MB-022 | Teleport requests | IMPLEMENTED | multiplayer/teleport | phone test pending |
| MB-023 | Autonomous brain | IMPLEMENTED | ai/brain | unit tests; live pending |
| MB-024 | Local LLM chat | EXPERIMENTAL | ai adapter | small-model benchmark pending |
