# Data Model: Foundation and Live Prices

## Asset (static catalog, in code)

| Field | Type | Notes |
|---|---|---|
| id | `'USD' \| 'EUR' \| 'GBP' \| 'GOLD_GRAM' \| 'GOLD_QUARTER' \| 'GOLD_HALF' \| 'GOLD_FULL' \| 'GOLD_REPUBLIC'` | stable; used in storage and later in transactions |
| kind | `'currency' \| 'gold'` | |
| unit | `'currency' \| 'gram' \| 'coin'` | how a quantity is counted later |
| nameKey | i18n key | display name per language |
| color | theme token | `asset-gold` for all gold; `asset-1/2/3` for USD/EUR/GBP |
| order | number | list order: USD, EUR, GBP, gram, quarter, half, full, Republic |

## Source (static registry, in code)

| Field | Type | Notes |
|---|---|---|
| id | `'truncgil' \| 'altinkaynak' \| 'tcmb'` | |
| name | string | shown as is ("Truncgil", "Altınkaynak", "TCMB") |
| website | URL | shown in Settings |
| assets | `AssetId[]` | what it covers |
| fetch | adapter | see [contracts/source-adapter.md](contracts/source-adapter.md) |

Per-asset source order: currencies `truncgil → altinkaynak → tcmb`; gold
`truncgil → altinkaynak`.

## Quote (cached, table `quote_cache`, one row per asset)

| Field | Type | Rule |
|---|---|---|
| asset_id | text, PK | an Asset id |
| source_id | text | the source that supplied it |
| bid | integer | Minor4 (1/10,000 ₺); > 0 |
| ask | integer | Minor4; ≥ bid |
| fetched_at | integer | epoch ms, device clock, when the app received it |
| source_time | integer, nullable | epoch ms, the source's own time if given |

Validation (before a quote replaces the cached one): bid and ask present and > 0,
bid ≤ ask, and |bid − cached bid| / cached bid ≤ 0.20 when a cached bid exists.

## Source status (table `source_status`, one row per source)

| Field | Type |
|---|---|
| source_id | text, PK |
| last_success_at | integer, nullable |
| last_error_at | integer, nullable |
| last_error | text, nullable: `'network' \| 'timeout' \| 'http' \| 'parse' \| 'invalid'` |

## Derived state (in memory, Zustand)

- **Freshness** of a quote: `fresh` if `now − fetched_at ≤ 1 h`, else `stale`; ages are
  clamped at 0 when the device clock moved back.
- **Refresh state:** `idle | refreshing`, plus `lastAttemptAt` and `offline` (the last
  attempt failed for every source with a network error).
- **Missing:** an asset with no cached quote and no successful fetch shows "no price
  yet".

## State transitions (one refresh)

```
idle ──(start / foreground ≥60 s / pull)──▶ refreshing
refreshing: fetch every source in parallel
  for each asset, walk its source order: first valid quote wins → write quote_cache
  update source_status per source
refreshing ──▶ idle (offline = every source failed with network/timeout)
```

Fetching all sources in parallel, then choosing per asset, keeps a refresh to one round
trip; at most three small requests.
