# Roadmap

Features are specified, planned and built one at a time with Spec Kit
(`specs/NNN-name/`). Scope may change; the constitution does not.

| # | Feature | Status |
|---|---|---|
| 001 | Foundation and live prices: app shell, Ledger design, TR/EN, three price sources with fallback, offline cache | Built, in review |
| — | Constitution amendment: F-Droid compatibility and Google-free dependencies (D7) | Next, before the next feature |
| — | Transactions and holdings, including backdated purchases | Next |
| — | Your yardstick: show value in gram gold, USD or another unit | Planned |
| — | Goals counted in their own unit | Planned |
| — | JSON export and import | Planned |
| — | Real returns against inflation (CPI) | Planned, lowest priority |

Numbers are assigned when a feature is specified.

## Direction

This is an R&D project; these notes steer choices without fixing them.

- **F-Droid.** The app will be published on F-Droid, so it stays Google-free and fully
  free software, with small per-ABI builds (DECISIONS D7, D8).
- **The home screen is not a rate board.** Overview lists prices only because holdings
  do not exist yet; it will become the user's own picture once transactions land.
- **It may grow into money tracking.** Monthly budget and spending ("this much money
  this month, spent like this") may follow if it sets the app apart and proves useful in
  daily use. It is added only when how it will be used is clear.
- **Name, icon, font and interface may change.** "Limon" is a working name kept in one
  file (`src/shared/product.json`); the icon is drawn by a script; type and colors live
  in the theme tokens.
