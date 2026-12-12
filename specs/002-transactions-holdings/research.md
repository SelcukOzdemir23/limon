# Research: Transactions and Holdings

All unknowns from the plan's Technical Context, resolved. 2026-12-11.

## R1. Navigation: React Navigation instead of Expo Router

**Decision:** replace Expo Router with React Navigation 7 used directly:
`@react-navigation/native`, `@react-navigation/native-stack` (screens: tabs, asset
detail, all transactions, today's prices) and `@react-navigation/bottom-tabs` with the
app's own tab bar component (the Ledger bar of feature 001). The entry becomes
`registerRootComponent(App)`. `expo-router` and `expo-linking` are removed; no deep links
are needed (no URLs, no sharing).

**Rationale:** Expo Router pulls `@expo/ui` (Jetpack Compose, about 6.5 MB per ABI)
for toolbars this app never shows, and it cannot be excluded (it is loaded at start;
DECISIONS D8). React Navigation is what Expo Router runs on, MIT, JavaScript only on top
of `react-native-screens`, which is already installed. Constitution 1.1.0 asks every
dependency to justify its size. Owner approved on 2026-12-11.

**Alternatives rejected:**
- Keep Expo Router: 6.5 MB of unused native code, forever.
- A hand-written screen switcher: back handling, state and transitions would be
  rebuilt by hand; React Navigation already does it well.

**Follow-ups:** constitution technical-constraints line changes from "Expo Router" to
"React Navigation" (PATCH 1.1.1, no principle or scope change). APK size is measured
again at the end of this feature (target under 20 MB per ABI).

## R2. Exact quantities and money

**Decision:**
- Quantities are integers in the asset's smallest unit: hundredths for gram gold and
  currencies (2 decimals), whole coins for quarter, half, full and Republic gold
  (`Asset.quantityDecimals`).
- Unit prices are Minor4 (1/10,000 lira, as in 001), restricted to whole kuruş on input.
- Ledger arithmetic uses `BigInt`. Remaining cost after a partial sale is kept as an
  exact fraction (numerator and denominator as `BigInt`), so the average cost method
  never rounds. Values are rounded half-up only when formatted.

**Rationale:** constitution II forbids binary floating point for stored values and
rounding before display; FR-016 asks for totals equal to the sum of their parts. A
partial sale divides cost by quantity, which no fixed-point unit can hold exactly; a
fraction can. Hermes supports `BigInt`.

**Alternatives rejected:** a fixed number of extra decimals (rounds on every sale,
error accumulates over hundreds of sales); a decimal library (a dependency for what 60
lines of fraction code do).

## R3. Holding calculation (average cost)

**Decision:** one pure function folds an asset's transactions in ledger order (date,
then entry time) into `{ quantity, cost, realised }`:
- buy: `quantity += q`, `cost += q × price`
- sell: if `q > quantity` → violation; `removed = cost × q / quantity`,
  `realised += q × price − removed`, `cost −= removed`, `quantity −= q`

Value is `quantity × bid` of the cached quote; gain is `value − cost`; percent is
`gain / cost`. The same fold validates proposed changes (R4).

## R4. Never sell what is not held

**Decision:** every insert, edit or delete is first applied to an in-memory copy of that
asset's transactions; the fold (R3) runs over it, and the change is written only if no
sale exceeds the quantity held at its point in the ledger. The violation names the date
and the quantity held then. Same-date order is the entry time (`created_at`), which an
edit keeps.

**Rationale:** FR-006 and SC-005 need the check on edits and deletions too, not only on
new sales; running the same fold the display uses means the rule and the numbers cannot
disagree.

## R5. Storage

**Decision:** SQLite migration 2 adds a `transactions` table (data-model.md). All
transactions are read once into the store at start (500 rows are a few kilobytes);
holdings are derived in memory and memoised per change. Writes go to SQLite first, then
to the store.

**Rationale:** FR-007 forbids storing holdings; reading everything keeps derivation
trivial and well under SC-004's 1 s at 500 rows.

## R6. Delete with undo

**Decision:** deleting removes the row at once and shows a snackbar with "Undo" for
6 seconds. Undo re-inserts the same row (same id and `created_at`), so ordering and
references are restored exactly. Leaving the screen ends the undo window.

**Rationale:** simpler and more honest than a soft-delete flag: what is in the database
is what is shown.

## R7. Date input

**Decision:** `@react-native-community/datetimepicker` 9.1.0 (the version Expo SDK 56
pins), Android's own date dialog, with `maximumDate` set to today. MIT, no Google
libraries, a small native module.

**Alternatives rejected:** three text fields for day, month and year (error-prone, and
locale order differs); a hand-drawn calendar (a lot of UI for one field).

## R8. Number input

**Decision:** a parser `parseQuantity(text, decimals)` accepts digits with either `,` or
`.` as the decimal mark and the active locale's grouping, rejects more decimals than
allowed, and returns the scaled integer. Fields use the numeric keyboard
(`decimal-pad`; `number-pad` for coins). The transaction total is shown while typing.

## R9. Where things live on screen

**Decision:** Overview shows, top to bottom: the overview figure (total value, total
gain line, source stamp), holding rows, then two quiet links: "All transactions" and
"Today's prices". The add action is the extended FAB of DESIGN.md §5. Add and edit use
the transaction sheet of DESIGN.md §5. Asset detail and All transactions are stack
screens. With no transactions, Overview shows the empty sentence, the primary "Add your
first purchase" button and the "Today's prices" link.

**Rationale:** follows DESIGN.md components already defined for this feature; the price
board moves one step away as the spec asks.
