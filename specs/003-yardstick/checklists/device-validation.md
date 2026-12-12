# Device Validation: Your Yardstick

**Date**: 2026-12-12
**Device**: Android emulator `kalkkil_test` (API 34, x86_64), 1080×2400, 420 dpi, dark,
tr-TR
**Builds**: debug (Metro) for rows 1–6; release APK (x86_64) for rows 8–9, 12–15 and
timings. Data: the 002 test database (500 transactions), upgraded in place (migration 3
ran on an existing database).

## Merge gates

- [x] `npm ci`
- [x] `npx tsc --noEmit`
- [x] `npm run lint`
- [x] `npm test`: 7 suites, 65 tests (yardstick contract cases, history parsers, small
  fractions over 500 transactions)
- [x] `npx prettier --check .`

## Quickstart rows

- [x] 1. First start of this version: switch ₺ · $ · € · gr under the total, ₺ selected,
  every figure as in 002
- [x] 2. Select $ online: total and holdings in dollars at once with "Geçmiş fiyatlar
  indiriliyor…", then cost and gain fill in
- [x] 3. Dollar holding checked by hand against the pulled database (exact fractions in
  Python): −19,69 $ · −%53,2, the same as the screen
- [x] 4. gr: figures marked ≈; "Yaklaşık: bazı altın fiyatları aylık. Nasıl?" opens the
  explanation listing each month, World Bank gold and the ECB rate
- [x] 5. Gram gold held 25,05 gr reads 25,05 gr in gr. Hand check of its gain in grams:
  −15,20 gr · −%37,8, the same as the screen
- [x] 6. Asset detail in $: cost, average cost, value, gain and realised gain in dollars;
  each transaction row shows lira and under it "o gün 12,44 $"
- [ ] 7. Contrast line on device: **not run**. With this data the lira gain is +%0,0,
  which has no direction, so no sentence appears (correct). The rule is covered by
  contract tests (opposite directions, same direction, rounding to zero, lira unit,
  holdings left out)
- [x] 8. Restart and reinstall: last unit ($, then gr) selected again
- [x] 9. Airplane mode, cold start (release): Overview in gr with every figure, ≈ marks,
  stamp "Çevrimdışısın"; `am start -W` TotalTime 696 ms
- [ ] 10. Fresh install offline: **not run** on device; "not available yet" without
  history is covered by contract tests
- [ ] 11. Purchase dated 2004: **not run** on device; "not available, before data" and
  its left-out caption are covered by contract tests
- [x] 12. Settings → Geçmiş fiyatlar: "ECB · Frankfurter 31.12.2004 – 11.12.2026",
  "World Bank · datasets/gold-prices 01.2005 – 11.2026", each with last fetch time
- [x] 13. Switch with 500 transactions (release): $ → gr and gr → ₺ both shown in the
  second screenshot after the tap (screenshots 185 ms apart, adb tap latency
  included), so under 0,4 s
- [x] 14. Largest font (2.0): switch stays one row of four. TalkBack labels (uiautomator):
  "Ölçü birimi" with "Türk lirası", "ABD doları", "Euro", "Gram altın"; total read as
  "Birikimin: 423,09 gr. yaklaşık kayıp −282,35 gr, −%40,0". English **not run** on
  device; formats are covered by unit tests
- [x] 15. Release APK x86_64: 19,126,131 bytes (002: 19.1 MB)

## Fixed during validation

- Hermes "Maximum BigInt size exceeded" with 500 transactions: fractions grew on every
  sale. Fixed in `fraction.ts` and `ledger.ts` (see research "Keeping exact fractions
  small", D10)
- Contrast line said "TL'de %0,0 arttı": directions now come from the rounded percent
- The switch moved by about 150 px when the ≈ note came and went, so a second tap could
  land on a holding row. It now sits right under the change line, above every line that
  comes and goes
- The total's screen reader label did not say "approximately" in gr; it does now
