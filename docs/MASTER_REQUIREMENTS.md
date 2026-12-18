# MineBud AI Master Requirements (Spec 1-100 merged)
Duplicates removed. Status per module in SPEC_AUDIT_AND_ROADMAP.md + TEST_REPORT.md.
Architecture: chat parser -> safety gate -> planner/brain -> skills -> mineflayer;
memory SQLite; dashboard local HTTP; event bus; settings/plugins/quests/knowledge modules.
Dependency map: mineflayer 4.39.1, pathfinder 2.4.5, armor-manager, auto-eat,
collectblock, vec3 (sab MIT, npm). Node >=22, MC 1.21.1, Termux Android.
Security: owner-only commands, hidden secret prompt, no auth/anti-cheat bypass,
bots sirf allowed server par, chat pacing, audit/notification history.
Testing: unit suite (npm test), lint, local Paper 1.21.1 integration, phone live pending.
Release: v0.9.0 -> phone verify -> benchmark -> v1.0.0. Rollback: git revert + backup restore.
Android: scripts/start-termux.sh one-command, wake-lock, dashboard 127.0.0.1:3737.
