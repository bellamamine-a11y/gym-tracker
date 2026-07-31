# Gym Tracker

Minimal, offline-first workout logger. No ads, no accounts, no cloud.

### Features
- Log exercises with **sets × weight × reps**
- Add multiple set combinations per exercise (e.g. 2×80kg×5 + 1×80kg×8)
- Track strength progress over time with charts
- Dark & light mode
- All data stored locally on your device

### Install
[<img src="https://fdroid.gitlab.io/artwork/badge/get-it-on.png" height="75">](https://f-droid.org/packages/com.anon.gymtracker)

Or download the latest APK from [Releases](https://github.com/bellamamine-a11y/gym-tracker/releases).

### Build
```bash
npm ci
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
```

### License
MIT
