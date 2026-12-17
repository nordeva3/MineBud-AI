#!/bin/bash
set -e
# No build step yet: plain ESM Node.js. Dashboard APK build arrives in Phase 10.
node --check src/chat/commandParser.js
node --check src/safety/actionGate.js
node --check src/config/loadConfig.js
echo build-ok
