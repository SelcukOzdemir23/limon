# Decisions

Short records of choices that shape the code. Newest last. Each names where the full
reasoning lives.

## D1. Expo with prebuild, Android only (2026-12-11)

React Native through Expo SDK 56 with Continuous Native Generation: `android/` is
generated, not committed. Android only; minimum SDK 29. TypeScript strict.
See `specs/001-foundation-prices/plan.md`.

## D2. Three price sources with per-asset fallback (2026-12-11)

Truncgil (`finans.truncgil.com/v4/today.json`) → Altınkaynak (public JSON) → TCMB
(`today.xml`, currencies only). All are fetched in parallel; for each asset the first
valid quote in that order wins, and a price is shown as soon as every source before its
winner has answered. Every price names its source.

Risks:
- Neither Truncgil nor Altınkaynak publishes API terms. Both are public and key-less;
  the app asks at most once a minute per device, and replacing a source is one file in
  `src/features/prices/sources/`. Before a public release the owner may ask both for
  permission.
- Truncgil serves an empty body about a third of the time while it rewrites its file,
  and answers with a ten-year `max-age`. The empty body falls back to Altınkaynak; the
  request sends `Cache-Control: no-cache` so Android never shows a cached body as new.

See `specs/001-foundation-prices/research.md` R1–R5.

## D3. One file may use the network (2026-12-11)

Only `src/features/prices/http.ts` calls `fetch`: GET, fixed URLs, no cookies, one
header. ESLint forbids `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` and HTTP
client packages everywhere else, and lint is a merge gate. INTERNET is the only Android
permission. Constitution Principle I.

## D4. Money as Minor4 integers (2026-12-11)

Amounts are integers in 1/10,000 TRY, parsed straight from the source text (`"6121.24"`,
`"6.125"`, `"51,107"`) without floats, and formatted per locale by hand. Constitution
Principle II. See `src/shared/money/minor4.ts`.

## D5. SQLite with numbered migrations (2026-12-11)

`expo-sqlite`, schema versioned by `PRAGMA user_version`; migration 1 holds the quote
cache and source status. Later features add tables by adding migrations, never by
editing old ones. See `specs/001-foundation-prices/data-model.md`.

## D6. Approximate gold history before install (2026-12-11)

For gold bought before the app was installed, the owner chose a monthly approximation
(world gold price × TCMB rate), always labelled "approximate". This needs a PATCH
amendment to constitution Principle II when that feature is specified. No manual price
entry. Carried out in 003 with the ECB dollar rate instead of TCMB's (D9).

## D7. F-Droid ready, Google-free (2026-12-11)

The app is meant for F-Droid as well, so it stays Google-free: no Google Play Services,
Firebase, Play Core, analytics or crash reporting SDKs, and every dependency must be
free software. The 0.1 release APK contains none of these (checked by listing its
classes: the only `com.google.android` code is the Apache-2.0 Material Components
library). Any new dependency is checked against this before it is added. Constitution 1.1.0
makes this a rule (Principle I).

## D8. Release size (2026-12-11)

R8 code and resource shrinking is on and native libraries are compressed
(`expo-build-properties`). Releases are built per ABI, as F-Droid does:
`./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a`. Size went from
100 MB (three ABIs, no shrinking) to about 26 MB per ABI. Of the rest, React Native and
Hermes are about 7 MB, and about 6.5 MB is Jetpack Compose pulled in by `@expo/ui`, a
dependency of `expo-router` used only for native stack toolbars. It cannot be dropped
without changing navigation (excluding it crashes expo-router at start), so the choice of
navigation library is to be revisited in the next feature's plan.

**Update (002, 2026-12-12).** Navigation moved from Expo Router to React Navigation 7
(002 research R1, constitution 1.1.1), which removes `@expo/ui` and Compose. A release
APK is now 18.8 MB for arm64-v8a and 19.1 MB for x86_64, with transactions and the date
picker included.

## D9. Price history in bulk, never per date (2026-12-12)

The yardstick needs each purchase's date price. Asking a source for one date at a time
would tell it the user's purchase dates, so history comes in two fixed requests that are
the same for every user: the whole ECB series since 2005 (Frankfurter, 230 KB) and the
whole monthly gold file (36 KB). They are kept raw in SQLite and refreshed at most every
12 or 24 hours, only when a unit other than lira is chosen or a backdated transaction
is being entered (its price hint uses the same history; the requests stay the same). From install on, the app also
keeps one price a day of the dollar, euro and gram gold from its own fetches, which
replaces the monthly gold approximation for those days (003 research R1–R6). Constitution
1.1.2 allows such derived values when labelled approximate with their inputs named.

## D10. Exact fractions that stay small (2026-12-12)

Converting hundreds of purchases at different rates makes exact sums expensive if every
step is reduced with Euclid (thousand-digit numbers). Fractions are now reduced only
while small; the fold keeps the remaining cost as one product and computes realised gain
as proceeds − (paid − remaining cost). Results are unchanged and still exact; 500 mixed
transactions convert in a few milliseconds (003 research R7).

## D11. Export replaces, through the system file dialog (2026-12-12)

Export writes one plain JSON file (`limon-export`, version 1) with exact integers to a
folder picked in Android's own dialog, so no storage permission and no upload. Import
checks the whole file, the sale rule included, then replaces all user data in one
transaction after a confirmation; it never merges, because rows have no identity
outside the phone. Cached prices and history are left out and fetched again.
`expo-file-system` was already in the APK through `expo` (005 research R1).

## D12. File dialogs after Android rebuilds the screen (2026-12-12)

When the font or display size changes while the app runs, Android rebuilds the activity
and expo-modules-core 56.0.27 does not register its file dialogs again: every dialog
call fails with "unregistered ActivityResultLauncher" until the app restarts, and
`File.pickFileAsync` reports that as a cancel. Handling those changes in the activity
instead left React Native layouts measured at the old size, so that was rejected. The
app now calls the dialogs through a thin wrapper (`backup/picker.ts`) that tells cancel,
this case and other failures apart, and says plainly that reopening the app fixes it.
Revisit when Expo fixes the registration.

## D13. Release signing key outside the repository (2026-12-13)

Release APKs are signed with the owner's key: RSA 4096, valid 10,000 days, alias `mihenk`,
DN `CN=Mihenk`. Its certificate SHA-256 is
`B2:DB:54:DA:14:1C:2C:E0:22:9E:67:A3:7D:5E:A6:96:16:C2:8C:D8:BC:12:3B:CF:B3:05:78:BA:5D:6F:1F:0B`.

The keystore and its passwords never enter the repository:
- The keystore lives on the build machine (`~/.config/mihenk/mihenk-release.jks`).
- Its passwords are in `~/.gradle/gradle.properties`, as the `MIHENK_RELEASE_*`
  properties.
- `plugins/withReleaseSigning.js` reads those properties at prebuild.

Without them, a release build keeps the debug key, so anyone can build and test; F-Droid
signs its own builds. **The keystore and password must be backed up.** If they are lost,
installed copies can no longer be updated.

## D14. The app is called Mihenk (2026-12-13)

The working name Limon became **Mihenk**, chosen by the owner. A mihenk taşı is a
touchstone: the stone a jeweller streaks gold on to test what it is really worth.
- The package id is `io.github.selcukozdemir23.mihenk`. It is fixed from v1 on.
- Exports are now written as `mihenk-export`, and files exported as `limon-export` still
  import.
- Builds before the rename used the debug key and the old package id, so they install
  beside the new app rather than updating it. Moving data means an export, then an
  import.
- Spec folders keep the old name where they were written; they are history.
