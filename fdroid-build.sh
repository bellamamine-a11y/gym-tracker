#!/bin/bash
# F-Droid build script for gym-tracker
# Usage: ./fdroid-build.sh
# F-Droid build recipe should call this script after npm install

set -e

export NVM_DIR="$HOME/.nvm"
if [ -s "$NVM_DIR/nvm.sh" ]; then
  \. "$NVM_DIR/nvm.sh"
  nvm use 22 >/dev/null 2>&1 || true
fi

export ANDROID_HOME=$HOME/Android/Sdk
export ANDROID_SDK_ROOT=$HOME/Android/Sdk
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk
export _JAVA_OPTIONS="-Xmx1536m"

cd "$(dirname "$0")"

echo "Installing dependencies..."
npm ci --legacy-peer-deps

echo "Generating Android project..."
npx expo prebuild --platform android --no-install

echo "Building APK..."
cd android
./gradlew assembleRelease

echo "APK built at: android/app/build/outputs/apk/release/app-release.apk"
