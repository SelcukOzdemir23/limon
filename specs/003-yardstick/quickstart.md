# Quickstart: Your Yardstick

Prerequisites, gates and build steps are those of
[001's quickstart](../001-foundation-prices/quickstart.md). Start from the 002 test data
(500 transactions) unless a row says otherwise; checks marked (release) use a release APK.

## Emulator checks

| # | Scenario | Expected |
|---|---|---|
| 1 | Overview, first start of this version | Switch ₺ · $ · € · gr under the total, ₺ selected; every figure as in 002 (US1) |
| 2 | Select $ online | Total and holdings in dollars with today's dollar source and age; "loading history" note, then cost and gain fill in (US1, US4) |
| 3 | Hand-check one dollar holding: two buys on known dates | Cost and gain match ECB rates of those dates to the cent (US2, SC-002) |
| 4 | Select gr; a holding bought in 2023 | Figures marked ≈; the explanation names month, World Bank gold and ECB rate (US2) |
| 5 | 10 g gram gold held, gr selected | Holding value reads 10,00 gr (edge case) |
| 6 | Asset detail and All transactions in $ | Each row: lira total, under it the dollar total of its date; realised gain in dollars (FR-004) |
| 7 | Arrange lira gain up, gold gain down; select gr | Contrast sentence with both percents and glyphs; absent in ₺ and when both go the same way (US3) |
| 8 | Restart the app | Last unit selected everywhere (FR-002) |
| 9 | Airplane mode, cold start (release) | Overview in the chosen unit with every figure in under 1 s; stale marks (SC-004) |
| 10 | Fresh install, airplane mode, select $ with past purchases | Values in dollars from the last price; cost and gain read "not available yet" (edge cases) |
| 11 | A purchase dated 2004 | Its holding's cost in $ reads "not available" with the reason; left out of the total gain, which says so |
| 12 | Settings → sources | Frankfurter and gold history listed with range and last update (US4) |
| 13 | Switch units with 500 transactions | Figures change in under half a second (SC-001) |
| 14 | TR ↔ EN, dark, largest font, TalkBack | Switch one row of four 48 dp targets; units and "approximately" read aloud (FR-017) |
| 15 | Release APK size per ABI | Within 1 MB of 002's 18.8 / 19.1 MB (SC-005) |
