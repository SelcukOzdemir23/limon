# Data Model: Your Yardstick

Builds on [001](../001-foundation-prices/data-model.md) (Asset, Source, Quote,
SourceStatus) and [002](../002-transactions-holdings/data-model.md) (Transaction,
Holding, Portfolio summary), which are unchanged. Migration 3 adds three tables.

## Yardstick (static, in code)

| Field | Type | Rule |
|---|---|---|
| id | `'TRY' \| 'USD' \| 'EUR' \| 'GOLD_GRAM'` | the four units of spec FR-001, in switch order |
| asset | `AssetId \| null` | the catalog asset that prices it today; none for lira |
| decimals | `2` | display precision (FR-015) |
| labelKey | message key | "₺", "$", "€", "gr" on the switch; full name for screen readers |

## Setting (stored, table `settings`)

| Field | Column | Type | Rule |
|---|---|---|---|
| key | `key` | text | primary key; this feature uses `yardstick` |
| value | `value` | text | for `yardstick`: a Yardstick id; anything else reads as `TRY` (FR-002) |

## History cache (stored, table `history_cache`)

One row per history source (research R1, R2); the raw body is parsed when needed.

| Field | Column | Type | Rule |
|---|---|---|---|
| source | `source_id` | `'frankfurter' \| 'goldMonthly'` | primary key |
| body | `body` | text | the last accepted response, unchanged |
| fetchedAt | `fetched_at` | integer, ms | when it was fetched; its local date bounds "published" (R3) |
| first | `first_period` | text | first day `YYYY-MM-DD` or month `YYYY-MM` in the body |
| last | `last_period` | text | last day or month in the body |

Accepted only when it parses, `first` is no later than 2005-01-03 (or 2005-01), and
`last` is recent (research R6). The last fetch error is kept in memory for the sources
list; `fetched_at` is the last success.

## Daily record (stored, table `daily_records`)

| Field | Column | Type | Rule |
|---|---|---|---|
| date | `date` | text `YYYY-MM-DD` | local calendar date of the refresh |
| asset | `asset_id` | `'USD' \| 'EUR' \| 'GOLD_GRAM'` | |
| bidPlusAsk | `bid_plus_ask` | integer, Minor4 | `bid + ask` of the quote; the midpoint is exactly half of it |
| source | `source_id` | SourceId | the quote's source |

Primary key `(date, asset_id)`; the last refresh of a day replaces earlier ones (R5).

```sql
CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
CREATE TABLE history_cache (
  source_id TEXT PRIMARY KEY NOT NULL,
  body TEXT NOT NULL,
  fetched_at INTEGER NOT NULL,
  first_period TEXT NOT NULL,
  last_period TEXT NOT NULL
);
CREATE TABLE daily_records (
  date TEXT NOT NULL,
  asset_id TEXT NOT NULL,
  bid_plus_ask INTEGER NOT NULL CHECK (bid_plus_ask > 0),
  source_id TEXT NOT NULL,
  PRIMARY KEY (date, asset_id)
);
```

## Rate (derived)

What `rateOn(unit, date)` returns (research R3): lira per one unit on a date.

| Field | Type | Definition |
|---|---|---|
| rate | exact fraction | lira per unit; > 0 |
| kind | `'published' \| 'record' \| 'approximate'` | which rule of FR-008 gave it |
| basis | text data | the day or month used and its source(s), for the explanation sheet |

or `{ missing: 'notYet' | 'beforeData' }`.

## Yardstick holding (derived, never stored)

A 002 Holding in a unit other than lira.

| Field | Type | Definition |
|---|---|---|
| value | fraction or none | own asset: quantity; else Holding.value ÷ today's midpoint (R4); none without either price |
| cost | fraction or missing | yardstick fold's remaining cost (R7) |
| averageCost | fraction or none | cost ÷ quantity |
| realised | fraction or missing | yardstick fold's realised gain |
| gain, gainPercent | fraction or none | value − cost; gain ÷ cost |
| kind | `'published' \| 'record' \| 'approximate'` | weakest kind used; `approximate` marks every figure that depends on it |
| missing | reason or none | first missing rate's reason and date |
| bases | list | the months and days used, for the explanation sheet |

## Yardstick summary (derived)

| Field | Definition |
|---|---|
| value | Σ value over held assets with a value |
| cost, gain, gainPercent | over held assets with a value and a cost |
| missingPrice | as in 002, plus "no price of the unit today" for the whole summary |
| missingCost | held assets left out of cost and gain, with reasons |
| approximate | any part approximate |
| unitQuote | today's quote of the yardstick asset (source, age, stale) |
| contrast | lira and yardstick gain percents when FR-014 holds, else none |

## Transaction in the yardstick (derived)

Each transaction row's total in the unit: `quantity × unitPrice ÷ rateOn(unit, date)`,
with `kind` or `missing` (spec FR-004).
