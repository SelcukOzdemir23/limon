# Contract: Ledger

The pure core of this feature, in `src/features/ledger/`. No I/O, no React; every
function is unit-tested with the cases below.

## Types

```ts
type Side = 'buy' | 'sell';
type Transaction = {
  id: number; asset: AssetId; side: Side; date: string; // YYYY-MM-DD
  quantity: number;  // scaled integer (data-model.md Asset.quantityDecimals)
  unitPrice: number; // Minor4, whole kuruş
  note: string | null; createdAt: number;
};
type Fraction = { n: bigint; d: bigint }; // d > 0, reduced
type Position = { quantity: bigint; cost: Fraction; realised: Fraction };
type Violation = { date: string; held: bigint; selling: bigint };
```

## Functions

| Function | Returns | Rule |
|---|---|---|
| `ledgerOrder(txs)` | `Transaction[]` | date ascending, then `createdAt` ascending |
| `fold(asset, txs)` | `{ position: Position } \| { violation: Violation }` | research R3; the first sale that exceeds the quantity held is the violation |
| `applyChange(txs, change)` | `{ next, violation }` | `change` is `{ insert }`, `{ update }` or `{ delete: id }`; folds every asset the change touches (an edit may move a row to another asset) without mutating `txs`; `violation` is the first one found, with its asset, or null |
| `holding(asset, position, quote)` | Holding (data-model.md) | value at `quote.bid`; none without a quote |
| `summary(holdings, now)` | Portfolio summary | leaves out holdings without a quote and lists them |
| `parseQuantity(text, decimals, locale)` | scaled integer or error | accepts `,` or `.` as decimal mark and locale grouping (a lone locale grouping mark before three digits groups: `2.450` in tr); errors: `empty`, `notNumber`, `tooManyDecimals`, `notPositive` |
| `parsePrice(text, locale)` | Minor4 or error | as above with 2 decimals, result × 100 |
| `formatFraction(f, decimals, locale)` | string | rounds half away from zero, only here |

## Test cases (minimum)

1. Two buys at different prices: cost is the sum, average cost = cost ÷ quantity.
2. Partial sale: average cost of the rest unchanged; realised = proceeds − removed cost;
   three successive one-third sales leave cost exactly 0 when quantity reaches 0.
3. Sale larger than held → violation with the date and the quantity held then.
4. A past-dated sale inserted before the buy that covers it → violation.
5. Deleting a buy that a later sale needs → violation; deleting an unrelated row → ok.
6. Same date: buy then sell (by `createdAt`) ok; sell then buy → violation.
7. Gram quantities: `"2,5"` and `"2.5"` → 250; `"2,555"` → `tooManyDecimals`; coins
   `"1,5"` → `tooManyDecimals`; `"0"` → `notPositive`.
8. Formatting: a cost of 10,000/3 lira shows as `3.333,33 ₺` (tr) and `₺3,333.33` (en),
   and a total equals the sum of its exact parts before rounding.
