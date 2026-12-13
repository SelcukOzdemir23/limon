# v1 release audit

Audit date: 2026-12-13. Audited build: `main` at 2e0f640 (features 001–009).

## Result

All v1 features in the constitution are built. Nothing found blocks a release on
technical grounds. Three decisions belong to the owner (see "Decisions needed").

| Check | Result |
|---|---|
| Direct dependencies | PASS: 21 packages, all MIT; the Nunito font is OFL-1.1 |
| Resolved Android libraries (`releaseRuntimeClasspath`) | PASS: only AndroidX, Kotlin, Facebook (React Native, Hermes, Fresco, SoLoader, Yoga), Square (OkHttp, Okio), Guava, Gson, Material Components, commons-io/codec, Brotli, zstd and pika (Expo). All Apache-2.0, MIT or BSD |
| Google proprietary code in the APK | PASS: no Play Services, Firebase, Play Core, Install Referrer, billing, analytics or crash reporting. The only `com.google.android` classes are Material Components, which is Apache-2.0 (D7) |
| Permissions | PASS: `INTERNET` only, plus the app's own non-exported receiver permission that AndroidX adds |
| SDK levels | minSdk 29 (Android 10), targetSdk and compileSdk 36 |
| Size | PASS: arm64-v8a release is 19.06 MB, against a budget of 30 MB per ABI |
| Network endpoints | PASS: exactly the sources listed in README, all fixed URLs. Prices go to Truncgil, then Altınkaynak, then TCMB. History goes to Frankfurter (ECB) and datasets/gold-prices. Inflation data ships with the app |
| Offline start | PASS: release x86_64 in airplane mode opens to Overview with the cached prices and "17 saat önce · Çevrimdışısın"; the real-return line works |
| Start time (emulator, release, warm disk) | `am start -W` TotalTime: 3.6 s first, then 1.7–2.2 s |
| Gates | PASS: tsc, lint, jest 132/132, prettier |

## Decisions needed

1. **Release signing key.**
   - Today `assembleRelease` signs with the debug key, as in the Expo template. That is
     fine for testing but must not be used for a public APK.
   - If F-Droid builds and signs the app itself, its key is used for F-Droid users.
   - If GitHub Releases also offers APKs, they need the owner's own key, created once and
     kept safe. Losing the key means users cannot update.
   - A reproducible build lets F-Droid ship the owner-signed APK instead. That takes more
     work with React Native.
2. **Name and icon.** "Limon" is a working name (`src/shared/product.json`). The package id
   `io.github.selcukozdemir23.limon` cannot change after publishing without losing
   updates, so it should be settled before v1.
3. **F-Droid anti-feature.**
   - Gold prices come only from Truncgil and Altınkaynak, which are non-free web
     services. TCMB covers currencies only.
   - F-Droid will likely mark the app `NonFreeNet`. This is common for price apps and does
     not block inclusion, but it shows on the app's page.
   - Whether the two services allow this use of their public endpoints is also worth a
     look before release.

## Smaller findings

- Overview footer, offline: the stamp gets longer ("· Çevrimdışısın"), so the
  "Tüm işlemler · Fiyatlar" links wrap to a second line close to the tab bar. They are
  still readable and reachable by scrolling. A later polish item.
- `expo-dom-webview` is autolinked by `expo` although the app uses no DOM components.
  It is free software. The size cost is small, and it can be excluded later.
- `versionName` is `0.1.0`, `versionCode` 1. To be set to 1.0.0 at release.

## Before every release

```bash
python3 scripts/update-cpi.py        # inflation index; commit if new months came in
npm ci && npx tsc --noEmit && npm run lint && npm test
npx expo prebuild --platform android --clean
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```
