# Contract: Swipe

| # | Case | Expected |
|---|---|---|
| 1 | `swipeThreshold(200)`, `(1000)` | 70, 140 |
| 2 | `swipeOutcome(-150, 400)`, `(150, 400)` | delete, edit |
| 3 | `(-139, 400)`, `(60, 400)`, width 0 | none |
| 4 | `isHorizontal(30,5)`, `(30,25)`, `(8,0)` | true, false, false |
