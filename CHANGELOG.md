# Changelog
All notable changes. Format: Keep a Changelog. Versioning: Semantic Versioning.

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
