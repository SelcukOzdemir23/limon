# Device Validation: Foundation and Live Prices

**Date**: 2026-12-11
**Device**: Android emulator `kalkkil_test` (API 34, x86_64), 1080×2400, 420 dpi
**Builds**: debug (Metro) for rows 5, 6, 8–11; release APK for rows 1–4, 7 and timings

## Merge gates

- [x] `npm ci`
- [x] `npx tsc --noEmit`
- [x] `npm run lint` (also proves the network rule; a planted `fetch` outside `http.ts` fails)
- [x] `npm test`: 4 suites, 29 tests
- [x] `npx prettier --check .`

## Quickstart rows

- [x] 1. First launch online: 8 assets, bid large, ask small, stamp "Truncgil · 23:23"
- [x] 2. Pull down: stamp time updates. Two quick pulls raised no error; that the second
  starts nothing rests on the store's in-flight guard, not on an observation
- [x] 3. Stamp opens the sheet: three sources, what each supplies and is used for,
  source time, last fetch, last error
- [x] 4. Airplane mode, cold start (release): cached prices, hollow ring, "You're offline"
- [x] 5. Clock 2 h ahead, offline: every row and the stamp say "2 saat önce"
- [x] 6. Truncgil disabled (debug-only override): every asset from Altınkaynak, stamp names it
- [x] 7. Fresh install in airplane mode (release): empty state, one "Try again" button;
  after connecting, the button fills the list
- [x] 8. Settings: privacy statement, three sources with assets and website links, version
- [x] 9. Turkish and English, light and dark: every screen follows; numbers as
  `6.124,70 ₺` (tr) and `₺6,124.70` (en)
- [x] 10. Goals: one plain sentence that goals come later
- [x] 11. Largest font (2.0×): every screen fits; tab labels cap at 1.5×. Accessibility
  tree: each price row reads name, bid, ask and source; stamp, links, tabs and buttons
  have labels and are at least 48 dp tall

## Success criteria

- [x] SC-001 (< 3 s): cold start with no cache to all 8 prices visible, three runs:
  1.54, 1.64, 1.57 s (includes about 0.28 s of screenshot polling)
- [x] SC-002 (< 1 s): offline cold start to cached prices visible, measured on a screen
  recording from the first launch frame: 0.76, 0.83, 0.90 s
- [x] SC-003: with Truncgil disabled, all 8 assets came from Altınkaynak (row 6);
  unit tests cover both dealers down (TCMB for currencies)
- [x] SC-004: lint forbids network APIs outside `src/features/prices/http.ts`;
  the release APK requests only `INTERNET`

## Found and fixed during validation

- Android's HTTP cache answered offline requests with Truncgil's old body (Truncgil
  sends a ten-year `max-age`), so the app showed old prices as just fetched. Requests
  now send `Cache-Control: no-cache`.
- Refresh waited for the slowest source (TCMB, about 3 s); prices now show as soon as
  they are decided.
- Truncgil returns an empty body about a third of the time; those refreshes fall back to
  Altınkaynak as designed (research R1).
- Touch targets under 48 dp (stamp, links), links unreachable by TalkBack inside the
  sheet's grouped blocks, ask prices without tabular digits, a stray `VIBRATE`
  permission: all fixed.

## Notes

- Geist's `tnum` feature works on Android: equal-length figures align (T039), so Geist
  Mono is not needed.
- Release size: about 26 MB per ABI with R8 and compressed native libraries (was
  100 MB for three ABIs without shrinking). The R8 build runs on the emulator with all
  three tabs, the sources sheet and the cache (docs/DECISIONS.md D8).
