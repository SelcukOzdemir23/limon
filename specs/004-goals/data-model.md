# Data Model: Goals in Their Own Unit

## Stored

### Goal (`goals` table, migration 4)

| Field | Column | Type | Rules |
|---|---|---|---|
| `Goal.id` | `id` | integer primary key | assigned on insert; creation order |
| `Goal.name` | `name` | text, not null | trimmed, 1–60 characters |
| `Goal.asset` | `asset_id` | text, not null | one of the eight catalog asset ids (no lira, FR-014) |
| `Goal.target` | `target` | integer, not null | > 0; scaled by the asset's `quantityDecimals` (×100 for currencies and grams, ×1 for coins) |
| `Goal.targetMonth` | `target_month` | text, null | `YYYY-MM` when set; any month, past allowed |
| `Goal.createdAt` | `created_at` | integer, not null | epoch ms |

Changing a goal's asset rescales nothing: the target is re-entered and re-validated with
the new asset's decimals.

## Derived (never stored)

### Goal progress

| Field | Meaning |
|---|---|
| `held` | scaled quantity of the goal's asset held today (ledger position, 0 when none) |
| `state` | `short` when held < target, `reached` when equal, `over` when greater |
| `left` | target − held when `short` |
| `over` | held − target when `over` |
| `fill` | held ÷ target capped at 1, a display number for the track only |

Several goals on one asset each use the whole `held` (FR-013).
