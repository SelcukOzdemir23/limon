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
entry.
