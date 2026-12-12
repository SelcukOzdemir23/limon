# Data Model: Export and Import

No new table. The feature reads and replaces existing tables.

## Export file

A UTF-8 JSON document, indented by two spaces.

| Field | Type | Rule |
|---|---|---|
| `format` | string | exactly `limon-export` |
| `version` | integer | 1; higher is refused |
| `exportedAt` | string | ISO 8601 time of export |
| `settings.yardstick` | string | one of `TRY`, `USD`, `EUR`, `GOLD_GRAM` |
| `settings.language` | string | one of `system`, `tr`, `en` |
| `transactions[]` | Transaction | as 002 data-model.md Transaction |
| `goals[]` | Goal | as 004 data-model.md Goal |
| `dailyRecords[]` | Daily record | as 003 data-model.md Daily record |

### Transaction (in the file)

`id` (positive integer, unique), `asset` (catalog id), `side` (`buy`/`sell`), `date`
(real calendar date `YYYY-MM-DD`), `quantity` (positive integer, scaled by the asset's
quantity decimals), `unitPrice` (positive integer Minor4, multiple of 100), `note`
(null or at most 200 characters), `createdAt` (epoch ms). Together, the transactions of
each asset must never sell more than is held on a sale's date.

### Goal (in the file)

`id` (positive integer, unique), `name` (1–60 characters, not blank), `asset` (catalog
id), `target` (positive integer, scaled), `targetMonth` (null or `YYYY-MM`, month
01–12), `createdAt` (epoch ms).

### Daily record (in the file)

`date` (real calendar date), `asset` (`USD`, `EUR`, `GOLD_GRAM`), `bidPlusAsk` (positive
integer Minor4), `source` (`truncgil`, `altinkaynak`, `tcmb`); unique per date and asset.

## Left out

`quote_cache`, `source_status` and `history_cache`: public prices, fetched again.
