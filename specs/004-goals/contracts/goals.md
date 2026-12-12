# Contract: Goals

Pure functions in `src/features/goals/`, unit tested in `goals.test.ts`. Quantities are
scaled integers as in data-model.md.

## `progress(target: bigint, held: bigint): GoalProgress`

| # | target | held | Expected |
|---|---|---|---|
| 1 | 20 (coin) | 12 | `short`, left 8, fill 0.6 |
| 2 | 20 | 20 | `reached`, fill 1 |
| 3 | 20 | 22 | `over`, over 2, fill 1 |
| 4 | 20 | 0 | `short`, left 20, fill 0 |
| 5 | 2000 (20,00 gr) | 1250 (12,50 gr) | `short`, left 750, fill 0.625 |

## `validateGoal(draft, locale): Result`

| # | Input | Expected |
|---|---|---|
| 6 | name "  Ev  ", USD, "5.000" (tr) | ok, name "Ev", target 500000 |
| 7 | name "" | error `name.empty` |
| 8 | name of 61 characters | error `name.long` |
| 9 | quarter, "12,5" | error `tooManyDecimals` |
| 10 | gram, "0" | error `notPositive` |
| 11 | asset `TRY` | rejected (not a catalog asset) |

## Text

| # | Case | tr | en |
|---|---|---|---|
| 12 | quarter 12 / 20 | `12 / 20 çeyrek`, `8 çeyrek kaldı` | `12 / 20 quarters`, `8 quarters left` |
| 13 | quarter, 1 left | `1 çeyrek kaldı` | `1 quarter left` |
| 14 | EUR 3.200 / 5.000 | `3.200 / 5.000 EUR`, `1.800 EUR kaldı` | `3,200 / 5,000 EUR`, `1,800 EUR left` |
| 15 | gram over | `22 / 20 gr`, `Hedefe ulaştın, 2 gr fazlası var` | `22 / 20 g`, `Goal reached, 2 g over` |
| 16 | target month 2028-06 | `Hedef tarihi: Haziran 2028` | `Target: June 2028` |
