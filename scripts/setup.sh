#!/data/data/com.termux/files/usr/bin/bash
set -e
echo "MineBud setup (Termux/Android)"
command -v node >/dev/null || { echo "Node nahi mila: pkg install nodejs git"; exit 1; }
node --version
npm install
npm test
echo "Setup OK. Start: MINEBUD_SERVER_HOST=<server> MINEBUD_OWNER_USERNAME=<name> MINEBUD_ALLOW_BOTS=true npm start"
