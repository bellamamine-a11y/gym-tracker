#!/bin/bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
nvm use 22 >/dev/null 2>&1

cd ~/projects/gym-tracker || exit 1

# Stop any existing Expo dev server
pkill -f "expo start" 2>/dev/null
sleep 1

# Start the dev server bound to the LAN IP so phones on the same WiFi can connect
nohup npx expo start --host lan > server.log 2>&1 &

echo "Expo dev server starting..."
echo "Logs: ~/projects/gym-tracker/server.log"
echo "Wait ~20 seconds, then check: tail -f ~/projects/gym-tracker/server.log"
