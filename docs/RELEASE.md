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

## Decisions

1. **Release signing key.** Done (D13): release builds are signed with the owner's key
   when the build machine has it.
2. **Name and icon.** Done (D14): the app is **Mihenk**, with package id
   `io.github.selcukozdemir23.mihenk`. A touchstone icon replaces the ledger mark.
3. **F-Droid anti-feature.** Accepted by the owner (2026-12-13): gold prices come from
   Truncgil and Altınkaynak, which are non-free web services, so F-Droid will likely mark
   the app `NonFreeNet`.

## Smaller findings

- Overview footer, offline: the stamp gets longer ("· Çevrimdışısın"), so the
  "Tüm işlemler · Fiyatlar" links wrap to a second line close to the tab bar. They are
  still readable and reachable by scrolling. A later polish item.
- `expo-dom-webview` is autolinked by `expo` although the app uses no DOM components.
  It is free software. The size cost is small, and it can be excluded later.
- Version: 1.0.0, released 2026-12-13 as GitHub Release `v1.0.0`, with signed APKs for arm64-v8a, armeabi-v7a and x86_64 (CHANGELOG.md).

## Before every release

```bash
python3 scripts/update-cpi.py        # inflation index; commit if new months came in
npm ci && npx tsc --noEmit && npm run lint && npm test
npx expo prebuild --platform android --clean
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
# repeat for armeabi-v7a and x86_64, then: version in app.config.ts and package.json,
# CHANGELOG.md, a tag vX.Y.Z on main and a GitHub Release with the APKs and SHA256SUMS
```
