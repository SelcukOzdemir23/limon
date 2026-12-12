# Device Validation: Goals in Their Own Unit

**Date**: 2026-12-12
**Device**: Android emulator `kalkkil_test` (API 34, x86_64), 1080×2400, 420 dpi, dark,
tr-TR (en-US for row 12)
**Build**: release APK (x86_64) for every row. Data: the 003 test database (500
transactions), upgraded in place (migration 4 ran on an existing database).

## Merge gates

- [x] `npm ci`
- [x] `npx tsc --noEmit`
- [x] `npm run lint`
- [x] `npm test`: 8 suites, 81 tests (16 new goal contract cases)
- [x] `npx prettier --check .`

## Quickstart rows

- [x] 1. Empty Goals tab: one sentence and "İlk hedefini ekle"
- [x] 2. "Ev", quarter, 30: "24 / 30 çeyrek", gold track at 80 %, "6 çeyrek kaldı"; 24 is
  Overview's quarter quantity
- [x] 3. Bought one quarter on Overview: Goals read "25 / 30 çeyrek" with no refresh
- [x] 4. Second quarter goal "Dugun", 10: both count 25; "Hedefe ulaştın, 15 çeyrek
  fazlası var", full track
- [x] 5. Euro goal 5.000: "27,2 / 5.000 EUR", a sliver of track, "4.972,8 EUR kaldı".
  A zero-held goal is covered by contract case 4
- [ ] 6. Sell below a reached goal: **not run** on device; the state comes from the same
  `progress()` as row 3 (contract cases 1–3)
- [x] 7. Edit: asset changed from quarter to euro and from half to pound (target label
  follows: "Hedef miktar, EUR"); target month set to Aralık 2028 via the year list, shown
  as "Hedef tarihi: Aralık 2028"; "Tarihi kaldır" removed it
- [x] 8. Delete "Sterlin": "Hedef silindi. Geri al"; Undo brought it back in its place
- [x] 9. Save empty: "Bunu doldur." under name and target; "12,5" quarters: "Yalnızca tam
  sayı."
- [x] 10. Yardstick on gr: goal figures stay in quarters, EUR and GBP
- [x] 11. Force-stop, airplane mode, cold start: TotalTime 299 ms; every goal as left
- [x] 12. English, font 2.0: "25 / 30 quarters", "5 quarters left", "Goal reached, 15
  quarters over", "27.2 / 5,000 EUR"; blocks hold. TalkBack labels: "Ev: hedef 30 çeyrek,
  elinde 25 çeyrek. 5 çeyrek kaldı." / "Ev: 25 quarters of 30 quarters. 5 quarters
  left."; the month is read when set
- [x] 13. Release APK x86_64: 19,149,387 bytes (003: 19,126,131; +23 KB)

## Notes

- With the keyboard open the target field sits below it; the sheet scrolls, as the
  transaction sheet does.
- Scrolled content shows under the transparent status bar on Goals, as on Settings
  since 001. Not changed here; worth a look in the planned interface pass.
