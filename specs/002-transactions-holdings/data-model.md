# Data Model: Transactions and Holdings

Builds on [001's data model](../001-foundation-prices/data-model.md) (Asset, Source,
Quote, SourceStatus), which is unchanged except for one new Asset field.

## Asset (static catalog, in code): one new field

| Field | Type | Notes |
|---|---|---|
| quantityDecimals | `0 \| 2` | 2 for gram gold and currencies, 0 for coins (spec FR-002) |

## Transaction (stored, table `transactions`, migration 2)

| Field | Column | Type | Rule |
|---|---|---|---|
| id | `id` | integer | primary key, assigned on insert; kept by undo |
| asset | `asset_id` | `AssetId` | one of the catalog ids |
| side | `side` | `'buy' \| 'sell'` | |
| date | `date` | text `YYYY-MM-DD` | local calendar date; not after today (FR-004) |
| quantity | `quantity` | integer | > 0, in units of 10^-quantityDecimals (FR-002) |
| unitPrice | `unit_price` | integer, Minor4 | > 0, a whole number of kuruş: `unit_price % 100 = 0` (FR-003) |
| note | `note` | text or null | at most 200 characters (FR-001) |
| createdAt | `created_at` | integer, ms | set on insert, never changed by edits; orders same-date rows (FR-006) |

```sql
CREATE TABLE transactions (
  id INTEGER PRIMARY KEY,
  asset_id TEXT NOT NULL,
  side TEXT NOT NULL CHECK (side IN ('buy', 'sell')),
  date TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price INTEGER NOT NULL CHECK (unit_price > 0 AND unit_price % 100 = 0),
  note TEXT CHECK (note IS NULL OR length(note) <= 200),
  created_at INTEGER NOT NULL
);
CREATE INDEX transactions_by_asset ON transactions (asset_id, date, created_at);
```

**Ledger order** for one asset: `date` ascending, then `created_at` ascending.
**Display order** (lists): the reverse.

**Invariant** (FR-006): folding an asset's transactions in ledger order, no sell's
quantity exceeds the quantity held just before it. Checked before every insert, update
and delete (research R4); a change that breaks it is not written.

## Holding (derived, never stored)

Computed per asset from its transactions (research R3) and the cached Quote.

| Field | Type | Definition |
|---|---|---|
| asset | `AssetId` | |
| quantity | integer (scaled) | buys − sells |
| cost | exact fraction of Minor4 | remaining cost by the average cost method (FR-008) |
| averageCost | fraction | cost ÷ quantity; undefined when quantity is 0 |
| realised | exact fraction of Minor4 | Σ over sells of (quantity × unitPrice − cost removed) (FR-012b) |
| quote | Quote or none | the cached quote for the asset (001) |
| value | fraction or none | quantity × quote.bid; none without a quote |
| gain | fraction or none | value − cost |
| gainPercent | fraction or none | gain ÷ cost (cost > 0 whenever quantity > 0) |

Holdings with quantity 0 are kept for the asset detail view (realised gain) but are not
listed on the Overview.

## Portfolio summary (derived)

| Field | Definition |
|---|---|
| value | Σ value over holdings with quantity > 0 and a quote |
| cost | Σ cost over the same holdings |
| gain, gainPercent | value − cost; gain ÷ cost |
| missingPrice | assets held without any quote: left out of the totals and named (FR-015) |
| stale | true when any quote used is stale (001 freshness) |

## Draft (form state, not stored)

The add or edit form holds text as typed: `asset`, `side`, `date`, `quantityText`,
`priceText`, `note`, and for an edit the original `id` and `createdAt`. On save it is
parsed (research R8), validated field by field (FR-001 to FR-004), then checked against
the ledger invariant before it is written.
