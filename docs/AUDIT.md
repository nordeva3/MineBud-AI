# Repository Audit (2026-12-18, upgrade prompt Phase 1)
## Implemented and tested
Brain, parser (Hinglish), chat-format fallback, permissions, teleport, scheduler, projects,
plugins, redstone plans, memory SQLite, dashboard APIs, safety gate, server-auth prompts.
Evidence: 54+ unit tests pass; local Paper 1.21.1 integration (spawn/chat/memory/collect/follow).
## Implemented but not verified (phone live test pending)
Combo PvP, strip mining, MLG, house build, fishing/hunting, autonomous goals, teleport accept.
Owner ko git pull karke MythicTides par test karna hai — tabhi VERIFIED honge.
## Partially implemented
Dashboard (web, not APK), per-server memory (profile key added, full isolation pending),
local LLM (adapter ready, phone benchmark pending), multi-agent (design only).
## Not implemented / unsupported
26.3 (Mineflayer max 26.1), GitHub Actions/Project (token scope blocked, issue #4),
plugin marketplace (jaan-boojh kar nahi), native APK.
## Security notes
- Offline username cryptographic identity NAHI hai: koi bhi wahi naam le sakta hai.
  Isliye bot sirf exact owner naam sunta hai, lekin asal suraksha server ke /login
  plugin aur bot-allowed rules se aati hai. Sensitive kaam ke liye server-side auth zaroori.
- Password sirf phone env se, kabhi repo/log/memory me nahi. Dashboard localhost-only,
  optional MINEBUD_DASHBOARD_TOKEN se POST protection.
- npm audit endpoint VM me fail hua (network), isliye dependency audit VERIFIED nahi hai.
## Repairs in this upgrade
README/package version sync (0.9.0), config validation, structured logger with secret
redaction, duplicate-task prevention, dashboard token auth, server profile key.
