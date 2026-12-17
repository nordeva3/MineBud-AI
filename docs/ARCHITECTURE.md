# Architecture

```
Owner (Millida client, 1.21.1) ----chat----> Minecraft server (1.21.1, bots permitted)
                                                  ^
                                                  | protocol 767 (Mineflayer)
Phone (Android 16)
  Termux: Node.js >=22
    src/bot        Mineflayer client, reconnect (bounded), owner verification
    src/chat       deterministic Hinglish/Hindi/English parser FIRST
    src/planner    goal planner -> structured actions only
    src/ai         local LLM adapter (llama.cpp / Ollama-compatible HTTP), chat+planning
    src/safety     action schema gate, emergency stop, allow-list   <-- every action passes here
    src/skills     survival / mining / farming / building / exploration / teamwork
    src/memory     SQLite (node:sqlite if Termux-verified), backup/export
    src/dashboard  local web UI on phone (Phase 10)
```

Rules:
1. Deterministic controller beats LLM: survival reflexes and known commands never wait for a model.
2. LLM proposes structured JSON actions; `src/safety/actionGate.js` validates; skills execute. No LLM-generated code execution, ever.
3. Bot process is independent of the launcher/rendering process.
4. Memory stores verified facts with source/time; AI assumptions are labelled, never stored as facts.
5. Fail closed: no owner configured => nobody can command; emergency stop blocks all but `stop`.
