#!/data/data/com.termux/files/usr/bin/bash
# MineBud one-command Termux starter.
#
# Why this exists: the raw start command is long, easy to paste wrong on a
# phone, and puts the server password into shell history. This script asks
# for the non-secret settings once (saved to ~/.minebud-start.conf, no
# password ever saved), asks for the password with hidden input each run,
# keeps Termux awake, installs dependencies if missing, then starts the bot.
#
# Usage:  bash scripts/start-termux.sh
# Dry run (print settings, do not start):  MINEBUD_DRY_RUN=1 bash scripts/start-termux.sh
set -e
cd "$(dirname "$0")/.."

CONF="${MINEBUD_START_CONF:-$HOME/.minebud-start.conf}"
# shellcheck disable=SC1090
[ -f "$CONF" ] && . "$CONF"

ask() { # ask VAR "prompt" "default"
  local var="$1" prompt="$2" def="${3:-}" val=""
  if [ -n "${!var:-}" ]; then return; fi
  if [ -t 0 ]; then
    if [ -n "$def" ]; then read -r -p "$prompt [$def]: " val; else read -r -p "$prompt: " val; fi
  fi
  printf -v "$var" '%s' "${val:-$def}"
}

ask MINEBUD_SERVER_HOST "Server address (jaise mc.example.fun)"
ask MINEBUD_SERVER_PORT "Server port" "25565"
ask MINEBUD_OWNER_USERNAME "Tumhara in-game username (owner)"
ask MINEBUD_BOT_USERNAME "Bot ka username" "MineBud"

if [ -z "$MINEBUD_SERVER_HOST" ] || [ -z "$MINEBUD_OWNER_USERNAME" ]; then
  echo "Server address aur owner username zaroori hai. Dobara chalao aur dono bharo."
  exit 1
fi

# Safety gate, same as the bot itself: only join servers that permit bots.
if [ "${MINEBUD_ALLOW_BOTS:-}" != "true" ]; then
  if [ -t 0 ]; then
    read -r -p "Kya is server par bot allowed hai? (haan/na): " ans
    case "$ans" in
      haan|Haan|HAAN|yes|Yes|YES|y|Y) MINEBUD_ALLOW_BOTS=true ;;
      *) echo "Bot allowed confirm hue bina start nahi karunga."; exit 1 ;;
    esac
  else
    echo "MINEBUD_ALLOW_BOTS=true set karo sirf tab jab server par bot allowed ho."
    exit 1
  fi
fi

# Password: hidden input, never saved, never printed, not in shell history.
if [ -z "${MINEBUD_SERVER_PASSWORD:-}" ] && [ -t 0 ]; then
  read -r -s -p "Bot account ka server password (screen par dikhega nahi, khali chhodo agar login plugin nahi hai): " MINEBUD_SERVER_PASSWORD
  echo
fi

# Save only the non-secret settings for next time.
umask 077
{
  printf 'MINEBUD_SERVER_HOST=%q\n' "$MINEBUD_SERVER_HOST"
  printf 'MINEBUD_SERVER_PORT=%q\n' "$MINEBUD_SERVER_PORT"
  printf 'MINEBUD_OWNER_USERNAME=%q\n' "$MINEBUD_OWNER_USERNAME"
  printf 'MINEBUD_BOT_USERNAME=%q\n' "$MINEBUD_BOT_USERNAME"
} > "$CONF"

export MINEBUD_SERVER_HOST MINEBUD_SERVER_PORT MINEBUD_OWNER_USERNAME \
       MINEBUD_BOT_USERNAME MINEBUD_ALLOW_BOTS MINEBUD_SERVER_PASSWORD

echo "Server: $MINEBUD_SERVER_HOST:$MINEBUD_SERVER_PORT | Owner: $MINEBUD_OWNER_USERNAME | Bot: $MINEBUD_BOT_USERNAME"
if [ -n "${MINEBUD_SERVER_PASSWORD:-}" ]; then echo "Password: set hai (dikhaya nahi jayega)"; else echo "Password: set nahi hai (login plugin hua to bot lobby me atkega)"; fi

if [ "${MINEBUD_DRY_RUN:-}" = "1" ]; then
  echo "Dry run: bot start nahi kiya."
  exit 0
fi

command -v node >/dev/null || { echo "Node nahi mila. Pehle: pkg upgrade -y && pkg install nodejs git"; exit 1; }
node -e 'const v=+process.versions.node.split(".")[0]; if (v<22) { console.error("Node >=22 chahiye, mila " + process.version); process.exit(1); }'

# Keep Android from killing Termux while Minecraft is in front.
command -v termux-wake-lock >/dev/null 2>&1 && termux-wake-lock || true

# git pull ke baad naye plugins bhi install hon, isliye lock file check karo
if [ ! -d node_modules/mineflayer ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  npm install
fi

if [ -z "$GEMINI_API_KEY" ]; then
  printf 'Gemini API key (optional, khali chhodo to bina AI chalega): '
  read -rs GEMINI_API_KEY; echo
  export GEMINI_API_KEY
fi
echo "MineBud start ho raha hai. Band karne ke liye Ctrl+C."
exec npm start
