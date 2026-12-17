# Security
- Secrets live in `.env` (git-ignored) or GitHub Secrets for CI. Never in code, issues or commits.
- Microsoft account tokens are stored only on the owner's device by the auth library cache; never upload them.
- Bot joins only servers that permit automated accounts. No bypass of authentication, CAPTCHA, anti-cheat or server restrictions.
- Owner verification: only configured owner usernames can command the bot.
- Report vulnerabilities privately to the repository owner; do not open a public issue with exploit details.
