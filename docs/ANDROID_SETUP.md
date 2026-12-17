# Android Setup (Termux)

1. Install Termux (F-Droid version recommended).
2. `pkg update && pkg install nodejs git`
3. `node --version` — must be >= 22 (Mineflayer requirement). If older, tell us the version; do not force it.
4. `git clone https://github.com/nordeva3/MineBud-AI && cd MineBud-AI && npm install`
5. Start (only for a server that permits bots):
   `MINEBUD_SERVER_HOST=<server> MINEBUD_OWNER_USERNAME=<your in-game name> MINEBUD_ALLOW_BOTS=true npm start`
6. Dashboard: phone browser me `http://127.0.0.1:3737`
7. Background: Termux wake-lock on rakho, battery optimisation me Termux ko unrestricted karo, warna Android bot ko band kar dega.
8. Local AI (optional): llama.cpp/Ollama-compatible endpoint + chhota 1-3B quantized model. Bina model ke bhi saare commands chalte hain.

Pending verification: real phone par RAM/battery benchmark (Phase 3 device test).
