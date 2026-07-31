#!/bin/bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
nvm use 22 >/dev/null 2>&1

export ANDROID_HOME=$HOME/Android/Sdk
export ANDROID_SDK_ROOT=$HOME/Android/Sdk
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk
export EAS_SKIP_AUTO_FINGERPRINT=1
export _JAVA_OPTIONS="-Xmx1536m"

cd ~/projects/gym-tracker
echo "Build started at $(date)"
echo "RAM: $(free -h | grep Mem | awk "{print \$3\" used, \"\$7\" avail\"}")"
echo "Swap: $(free -h | grep Swap | awk "{print \$2\" total, \"\$3\" used\"}")"
echo "---"

export ORG_GRADLE_PROJECT_reactNativeArchitectures=arm64-v8a,armeabi-v7a
export EAS_BUILD_PROFILE=preview
npx eas-cli@latest build --local --profile preview --platform android --non-interactive
