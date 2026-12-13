# Roadmap

Features are specified, planned and built one at a time with Spec Kit
(`specs/NNN-name/`). Scope may change; the constitution does not.

| # | Feature | Status |
|---|---|---|
| 001 | Foundation and live prices: app shell, Ledger design, TR/EN, three price sources with fallback, offline cache | Done |
| — | Constitution 1.1.0: F-Droid compatibility, Google-free dependencies, size budget | Done |
| 002 | Transactions and holdings: buys and sales, backdated purchases, average cost, realised gain, Overview as your own picture, React Navigation | Done |
| 003 | Your yardstick: values, cost and gain in lira, dollars, euros or gram gold, at each purchase date's price; contrast line | Done |
| 004 | Goals counted in their own unit: target in an asset's own unit, progress from what is held | Done |
| — | Fix: a backdated transaction shows that date's approximate price under the price field, filled in with one tap; Delete stands out in `loss` | Done |
| 005 | Export and import: all user data to a JSON file in a folder you pick, and back, replacing what is on the phone after a check and a confirmation | Done |
| 006 | Onboarding: three steps on a first run with no data (what it does and the language, the yardstick, privacy and importing a backup) | Done |
| 007 | Swipe to edit or delete: goals and an asset's transactions; left deletes with Undo (sale rule kept), right edits; screen-reader Delete action | Done |
| — | Fix: scrolled content no longer runs under the status bar | Done |
| 008 | Interface pass: Pay haritası (a treemap of the savings), soft rounded fields, Nunito, a floating tab bar, a one-screen transaction sheet | Done |
| 009 | Real returns against inflation: in lira, each purchase raised by Turkey's monthly CPI (Eurostat HICP, shipped with the app) to compare with today's value; index and period named | Done |
| — | Settings: language choice (phone, Türkçe, English) | Done |
| — | Settings: other preferences | Planned, v2 |
| — | Monthly money management: salary, rent, groceries, shopping beside savings | Direction, after v1.0 |

Numbers are assigned when a feature is specified.

## Direction

This is an R&D project; these notes steer choices without fixing them.

- **F-Droid.** The app will be published on F-Droid, so it stays Google-free and fully
  free software, with small per-ABI builds (DECISIONS D7, D8).
- **The home screen is not a rate board.** Since 002, Overview shows the user's own
  savings; today's prices are one step away.
- **It may grow into money tracking (owner, 2026-12-12: after v1.0).** Monthly budget and spending ("this much money
  this month, spent like this") may follow if it sets the app apart and proves useful in
  daily use. It is added only when how it will be used is clear.
- **Name, icon, font and interface may change.** The app is called Mihenk (DECISIONS D14), kept in one
  file (`src/shared/product.json`); the icon is drawn by a script; type and colors live
  in the theme tokens.
