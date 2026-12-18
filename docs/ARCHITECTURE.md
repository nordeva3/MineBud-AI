# MineBud Architecture — Chat Brain + Movement Brain + Work Brain
Chat: src/chat (parser/intent/chatFormat) + src/ai (personality/gemini/localLlm/brain)
Coordinator: src/bot/bot.js (pipeline: parse -> owner check -> safety gate -> execute -> report)
Movement: src/skills/skills.js goto/follow/patrol + mineflayer-pathfinder A*, stuck recovery
Work: src/planner + src/skills + src/features (quests/awareness/knowledge)
Memory: src/memory SQLite; Settings/Plugins/EventBus: src/core
Dashboard: src/dashboard local HTTP + voice; Security: src/safety + src/authentication
Tests: tests/unit (70+), local Paper 1.21.1 integration, phone live = final gate.
