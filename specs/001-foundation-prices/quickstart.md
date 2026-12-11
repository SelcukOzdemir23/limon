# Quickstart: Foundation and Live Prices

## Prerequisites

- Node 22+, JDK 17 (`JAVA_HOME`), `ANDROID_HOME=~/Android/Sdk`
- An Android emulator (API 29+), e.g. the `kalkkil_test` AVD

## Gates

```bash
npm ci
npx tsc --noEmit
npm run lint      # also proves no network access outside src/features/prices/http.ts
npm test          # parsers against contracts/fixtures, validation, fallback, freshness, Minor4
```

## Run

```bash
npx expo prebuild --platform android --clean
npx expo run:android
```

## Emulator checks

| # | Scenario | Expected |
|---|---|---|
| 1 | First launch, online | Overview lists 8 assets: bid large, ask small; stamp "Truncgil · HH:MM" (US1) |
| 2 | Pull down | Stamp time updates; no second refresh while one runs (US1) |
| 3 | Tap the stamp | Sheet lists Truncgil, Altınkaynak, TCMB with assets and last fetch (US1) |
| 4 | Airplane mode, restart app | Last prices with their age; stamp says offline (US2) |
| 5 | Set the device clock 2 h ahead | Prices marked stale with age in words (US2) |
| 6 | Block `finans.truncgil.com` (emulator hosts file or a debug-only source override) | Prices come from Altınkaynak; stamp names it (US2) |
| 7 | Fresh install, airplane mode | Empty state: prices need one connection, retry button (US2) |
| 8 | Settings | Privacy statement and three sources with websites (US3) |
| 9 | Device language TR ↔ EN, theme light ↔ dark | Every screen follows, numbers formatted per locale (US4) |
| 10 | Goals tab | Plain "coming later" screen (US4) |
| 11 | TalkBack on, font size largest | Every row and control is read and fits (FR-016) |
