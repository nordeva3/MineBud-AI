#!/data/data/com.termux/files/usr/bin/bash
# MineBud safely band karo
pkill -f "node src/main.js" && echo "MineBud band ho gaya." || echo "MineBud chal hi nahi raha tha."
termux-wake-unlock 2>/dev/null || true
