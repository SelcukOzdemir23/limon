# Contract: Fields (`src/shared/theme/tokens.ts` `fields`, mapped in `src/features/prices/assets.ts`)

| Asset | Field | Fill | Text |
|---|---|---|---|
| GOLD_GRAM | goldGram | #E3A521 | #151515 |
| GOLD_QUARTER, GOLD_HALF, GOLD_FULL, GOLD_REPUBLIC | goldCoin | #F4D27C | #151515 |
| USD | usd | #1E7A55 | #FFFFFF |
| EUR | eur | #2D58CF | #FFFFFF |
| GBP | gbp | #9C3F7A | #FFFFFF |
| Diğer / Other | other | #8C8C86 | #151515 |

Fields are the same in both themes. On a light `bg`, a `goldCoin` track or chip gets a
1px `inkDim` outline, because its fill is under 3:1 against white.
