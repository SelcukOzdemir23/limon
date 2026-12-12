# Quickstart: Transactions and Holdings

Prerequisites, gates and build steps are those of
[001's quickstart](../001-foundation-prices/quickstart.md). Run checks on a release
APK built for `x86_64` where noted.

## Emulator checks

| # | Scenario | Expected |
|---|---|---|
| 1 | Fresh install, prices loaded | Overview: one empty sentence, "Add your first purchase", "Today's prices" (US1) |
| 2 | Add: quarter gold, buy, quantity 2, keep the prefilled price and today's date | Overview total = 2 × today's bid; gain shown with sign and glyph; price source and age shown (US1) |
| 3 | Add: gram gold, buy, 10 g, date two years ago, price 2,450 | Holding includes it; average cost reflects both prices; date shown in the list (US2) |
| 4 | Try a date in the future | Date dialog does not allow it (US2) |
| 5 | Sell 1 quarter at a typed price | Quantity 1; average cost unchanged; asset detail shows realised gain (US3) |
| 6 | Try to sell 5 quarters | Refused, message names the quantity held (US3) |
| 7 | Delete the first quarter purchase | Refused: the sale would exceed what was held (US4) |
| 8 | Delete the gram purchase, then Undo | Row and totals come back unchanged (US4) |
| 9 | Edit a purchase's quantity | Overview and detail update at once (US4) |
| 10 | Sell all quarters, open All transactions | Quarter gone from Overview; its rows listed; its detail opens with realised gain (FR-012a) |
| 11 | Open Today's prices from Overview, then back | 001 price list with sources and refresh; back returns to Overview (US5) |
| 12 | Airplane mode, cold start (release) | Holdings with last values, stale marks and offline stamp in under 1 s (SC-006) |
| 13 | TR ↔ EN, light ↔ dark, largest font, TalkBack | Every new screen follows; gains read as gain or loss; targets ≥ 48 dp (FR-018) |
| 14 | Release APK size per ABI | Under 20 MB after the navigation change (research R1) |
