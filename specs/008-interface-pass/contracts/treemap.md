# Contract: Treemap (`src/features/overview/treemap.ts`)

`squarify(items: MapItem[], w: number, h: number): Tile[]`
`groupSmall(items: MapItem[]): MapGroups`

| # | Case | Expected |
|---|---|---|
| 1 | `squarify([], 300, 400)` | `[]` |
| 2 | one item, 300×400 | one tile `{x:0,y:0,w:300,h:400,share:1}` |
| 3 | weights 6,6,4,3,2,2,1 in 600×400 | 7 tiles; sum of areas = 240000 (±1); each area ∝ weight (±1%); none overlaps; all inside |
| 4 | same input in any order | same tiles (sorted internally) |
| 5 | weights 50,30,20 | worst aspect ratio ≤ 3 |
| 6 | a tile 40 wide | `compact: true` |
| 7 | `groupSmall` with 4 items, one at 1% | nothing grouped |
| 8 | 6 items: 40,30,20,6,3,1 | `other` = the 3% and 1% ids; `otherWeight` 4; drawn 4 |
| 9 | 5 items where all but one are under 5% | grouped only while at least 2 stay drawn |
| 10 | zero or negative weight | ignored |

# Contract: Dates (`src/features/ledger/format.ts`)

| # | Case | Expected |
|---|---|---|
| 1 | `dayBefore('2026-03-01')` | `2026-02-28` |
| 2 | `dayBefore('2024-03-01')` | `2024-02-29` |
| 3 | `dayBefore('2027-01-01')` | `2026-12-31` |
| 4 | `toIsoDate(2026-12-12 23:30 local)` | `2026-12-12` |
