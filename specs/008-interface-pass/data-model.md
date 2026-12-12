# Data Model: Interface Pass

No stored data changes. These are view models only.

## Field

| Field | Type | Rule |
|---|---|---|
| `Field.fill` | hex colour | Same in both themes (DESIGN.md §2) |
| `Field.text` | hex colour | Fixed text colour on that fill; contrast ≥ 4.5:1 |

Six fields: `goldGram`, `goldCoin`, `usd`, `eur`, `gbp`, `other`. Every `Asset` maps to
exactly one (contracts/fields.md). It replaces `Asset.color`.

## MapItem (input of the layout)

| Field | Type | Rule |
|---|---|---|
| `MapItem.id` | `AssetId \| 'OTHER'` | unique |
| `MapItem.weight` | number | > 0; holdings with a zero or missing value are not items |

## Tile (output of the layout)

| Field | Type | Rule |
|---|---|---|
| `Tile.id` | as MapItem | |
| `Tile.x`, `Tile.y`, `Tile.w`, `Tile.h` | number (dp) | inside the map; tiles do not overlap; areas are proportional to weight |
| `Tile.share` | number 0..1 | weight / total |
| `Tile.compact` | boolean | `w < 56 \|\| h < 56` (DESIGN.md `map.minSide`) |

## MapGroups

| Field | Type | Rule |
|---|---|---|
| `MapGroups.drawn` | MapItem[] | weight-descending |
| `MapGroups.other` | AssetId[] | non-empty only when there are more than 4 priced holdings, and then only those with share < 0.05; never leaves `drawn` with fewer than 2 |
| `MapGroups.otherWeight` | number | sum of the grouped weights |
