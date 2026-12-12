# Data Model: Real Returns Against Inflation

No stored data. Everything is derived (constitution II).

## PriceIndex (bundled, `cpi.json`)

| Field | Type | Rule |
|---|---|---|
| `index` | string | Name shown in the sheet and the sources list |
| `website`, `license` | string | Link and licence shown with the source |
| `updated` | ISO date | When the script last ran |
| `link` | `YYYY-MM` | The month both series share (2025-12) |
| `old.months` | month → decimal string | 2015=100; must run 2005-01 to `link` with no gaps; every value > 0 |
| `new.months` | month → decimal string | 2025=100; starts at `link`, no gaps; every value > 0 |

Read form: `{ first, last, values: Map<month, Fraction> }`, all on the 2015=100 base
(research R3). A file that breaks a rule reads as `null`, and no real figure is shown.

## Factor

`factor(month)`:
- `I(last) ÷ I(month)` when `first ≤ month ≤ last`;
- `1` when `month > last`;
- `null` when `month < first`.

## RealReturn

| Field | Type | Rule |
|---|---|---|
| `cost` | Fraction (Minor4 lira) | Average-cost fold of scaled amounts (research R4) |
| `gain` | Fraction | value − cost |
| `percent` | Fraction \| null | gain ÷ cost; null when cost is 0 |
| `from` | `YYYY-MM` | Earliest month among the transactions folded |
| `to` | `YYYY-MM` | The index's last month |
| `beyond` | boolean | Some transaction is after `to` (factor 1 used) |

Total: the sum over held, priced holdings. Null if any of them has a `null` factor.
