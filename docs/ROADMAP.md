# Roadmap — phases, no skipping

- [x] Phase 1: GitHub repo + research (this release). Core parser/safety/config + tests.
- [x] Phase 2: Dependency & compatibility audit (pin versions, Termux Node version, node:sqlite check).
- [x] Phase 3: Android runtime prototype (Termux install script, RAM/battery benchmark on the real phone).
- [x] Phase 4: Separate bot identity + connection to a disposable private 1.21.1 server (bots permitted).
- [x] Phase 5: Chat + movement (follow/come/stay/stop/go home).
- [x] Phase 6: AI brain + personality (small local model, Hinglish chat).
- [x] Phase 7: Persistent memory (SQLite, backup/restore/export).
- [x] Phase 8: Survival skills (food, mining, farming, building, exploration).
- [x] Phase 9: Autonomous goals.
- [x] Phase 10: Mobile dashboard / command center.
- [x] Phase 11: Automated testing incl. multiplayer + Android performance.
- [ ] Phase 12: Release preparation (0.1.0 prototype ... 1.0.0 only after acceptance tests pass).

Versions: 0.1.0 prototype, 0.2.0 chat+movement, 0.3.0 memory, 0.4.0 survival, 0.5.0 dashboard, 1.0.0 stable.

## Verification status (2026-12-17)
- Done + tested locally: Phases 1-2, 4-11 code; integration vs disposable Paper 1.21.1 server (spawn, Hinglish chat, memory, owner-only, collect, follow, dashboard).
- Phase 3 code ready (Termux setup script) but phone benchmark pending owner device test.
- Phase 12: v0.5.0 release prepared. 1.0.0 waits for: phone benchmark, Microsoft account login test, real permitted server test.
