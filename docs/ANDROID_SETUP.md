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

## Cracked / offline mode (owner setup, confirmed 2026-12-17)
Owner ke paas Microsoft account nahi hai, cracked khelta hai. Isliye bot ka default auth `offline` hai:
koi Microsoft login nahi lagega. Shart sirf ye hai ki server bhi offline-mode (cracked) ho aur wahan
bot account allowed ho. Online-mode (premium) server par ye bot bina asli account ke join nahi karega,
aur hum auth bypass bhi nahi karenge.
Bot ka username config me set karo (jaise MineBud), owner username me apna cracked in-game naam.

## Server login plugin (/register, /login)
Bahut se cracked servers pehle `/register <password> <password>` aur baad me `/login <password>`
mangte hain. Bot ye khud kar lega, bas start karte time apna banaya hua password env me do
(chat me kabhi mat bhejo, repo me kabhi mat likho):
`MINEBUD_SERVER_PASSWORD=<tumhara-banaya-password> ... npm start`
Password set nahi hoga to bot login lobby me atka rahega aur console me hint ayega.
Agar `MineBud` naam server par pehle se kisi aur ne register kar rakha hai to login fail hoga —
tab `MINEBUD_BOT_USERNAME=MineBud_<kuch-unique>` dekar naya naam use karo.
