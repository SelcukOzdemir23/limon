# Device Validation: Transactions and Holdings

**Date**: 2026-12-12
**Device**: Android emulator `kalkkil_test` (API 34, x86_64), 1080×2400, 420 dpi
**Builds**: debug (Metro) for rows 3–11 and 13; release APK for rows 1–2, 12, 14 and
timings. Data upgraded in place from 001 (migration 2 ran on an existing database).

## Merge gates

- [x] `npm ci`
- [x] `npx tsc --noEmit`
- [x] `npm run lint`
- [x] `npm test`: 5 suites, 41 tests (12 new ledger tests: contract cases 1–8 and more)
- [x] `npx prettier --check .`

## Quickstart rows

- [x] 1. Fresh Overview: one sentence, primary "Add your first purchase", "Today's
  prices" link
- [x] 2. Quarter gold, buy, 2, prefilled price (Altınkaynak ask, named under the field),
  today: total = 2 × bid, gain with sign, ▼ glyph and color, source stamp
- [x] 3. Gram gold, 10 g, dated two years back via the year list, price typed as
  `2,450` (en grouping): total 24,500.00, holding and gain correct, date in the row.
  Changing the date did not change the price (FR-005)
- [x] 4. The date dialog greys out every day after today
- [x] 5. Sell 1 quarter at 11,000: quantity 1, average cost unchanged (10,314), realised
  +686 in the detail
- [x] 6. Sell 5 quarters: refused, "On 12/12/2026 you held 2 pcs, so you can't sell 5
  pcs."; the field hint already showed the 2 held
- [x] 7. Delete the quarter purchase: refused, names the sale it would leave short
- [x] 8. Delete the gram purchase: snackbar "Transaction deleted. Undo"; Undo brought
  the row and all figures back
- [x] 9. Edit the quarter purchase quantity 2 → 3: detail and Overview updated at once
- [x] 10. Sell all quarters: gone from Overview; All transactions lists its rows; its
  detail opens with 0 pcs and realised +372 (686 − 314)
- [x] 11. Today's prices from Overview: 001 list with sources; back returns to Overview
- [x] 12. Airplane mode, cold start (release, 500 transactions): holdings, totals and
  "offline" stamp visible about 0.7 s after the tap (SC-006)
- [x] 13. Turkish, light theme, font scale 2.0: rows stack instead of squeezing names;
  TalkBack labels read direction in words ("kazanç +36.739,50 ₺, +%150,0"); targets
  ≥ 48 dp
- [x] 14. Release APK: 18.8 MB (arm64-v8a), 19.1 MB (x86_64), down from about 26 MB in 001

## Success criteria

- [x] SC-001: today's purchase in four taps plus the quantity
- [x] SC-002: two-years-ago purchase with its own price, well under a minute
- [x] SC-003: unit tests for exact cost, value and gain (contract cases 1, 2, 8)
- [x] SC-004: with 500 transactions an asset detail opened in about 0.4 s
- [x] SC-005: every oversell, and every edit or delete into one, refused (rows 6, 7;
  tests 3–6)
- [x] SC-006: row 12

## Found and fixed during validation

- A screen's own content style replaced the shared padding (Overview edge to edge).
- Edit mode showed another asset's prefilled price: prefill moved from an effect into
  the asset and side handlers.
- At font scale 2.0 names were squeezed letter by letter: rows now stack.
- The total figure wrapped its ₺ sign at large values: it now shrinks to one line.
