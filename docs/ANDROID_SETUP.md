# Android Setup (Termux) — to be verified on the real phone in Phase 3

Planned: Termux -> `pkg install nodejs git` -> clone repo -> `npm install` -> configure `.env` -> start bot.
Open questions for Phase 3: Termux Node version (>=22 needed), background process limits (Android battery optimisation / wake-lock), RAM with game running, `node:sqlite` availability.
Do not promise smooth Minecraft + large local model together on 8 GB RAM.

## Cracked / offline mode (owner setup, confirmed 2026-12-17)
Owner ke paas Microsoft account nahi hai, cracked khelta hai. Isliye bot ka default auth `offline` hai:
koi Microsoft login nahi lagega. Shart sirf ye hai ki server bhi offline-mode (cracked) ho aur wahan
bot account allowed ho. Online-mode (premium) server par ye bot bina asli account ke join nahi karega,
aur hum auth bypass bhi nahi karenge.
Bot ka username config me set karo (jaise MineBud), owner username me apna cracked in-game naam.
