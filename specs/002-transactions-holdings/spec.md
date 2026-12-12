# Feature Specification: Transactions and Holdings

**Feature Branch**: `002-transactions-holdings`

**Created**: 2026-12-11

**Status**: Draft

## Clarifications

### Session 2026-12-11

- Q: Should the profit or loss already made on sales (realised gain) be shown? → A: Yes,
  in the asset's detail view only; the Overview shows the gain on what is held now.
- Q: Where are a sold-out asset's transactions and realised gain found? → A: In an "All
  transactions" list reachable from the Overview in one step, covering every asset.

**Input**: User description: "Transactions and holdings. The user records what they bought and sold: manual buy and sell transactions for the v1 assets (USD, EUR, GBP; gram, quarter, half, full and Republic gold), each with date, quantity, unit price paid or received in Turkish lira, and an optional note. Past-dated transactions are first-class ("I bought 10 grams two years ago at 1,100 lira"): the user enters the price they actually paid, so no historical market price is needed for this feature. Transactions can be edited and deleted (with undo), and selling more than is held is not allowed. Holdings are always derived from transactions, never stored: for each asset, the quantity held, what it cost (average cost), its value at today's dealer buying (bid) price with that price's source and age, and the gain or loss in lira and percent, never signalled by colour alone. The Overview screen becomes the user's own picture: total value of all holdings in lira and total gain, then one row per held asset; when there are no transactions yet it shows a calm empty state with one action to add the first purchase, and the current price list moves to a secondary place reachable from Overview (it no longer is the home screen). Adding a transaction is fast: pick asset, buy or sell, quantity, price (prefilled with today's dealer price for buys, editable), date (today by default). All values work offline with the last known prices and say when prices are stale. Choosing another yardstick (USD, gram gold), goals, export/import and inflation are later features; this feature shows everything in Turkish lira only."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Record a purchase and see what it is worth (Priority: P1)

A person who keeps gold and foreign currency at home writes down a purchase: "today I
bought 2 quarter gold coins at 10,300 lira each". The app keeps it on the phone and the
Overview immediately shows what they hold, what it cost and what it is worth today.

**Why this priority**: This is the reason the app exists. Without recorded purchases
there is nothing to measure; with even one, the app already answers "what is my gold
worth now?".

**Independent Test**: On a fresh install with prices loaded, add one purchase and check
that the Overview shows that asset with its quantity, cost, today's value and the gain
or loss.

**Acceptance Scenarios**:

1. **Given** no transactions, **When** the user opens the app, **Then** the Overview
   shows a calm empty state with one action to add a first purchase, and a way to see
   today's prices.
2. **Given** the add form, **When** the user picks an asset and "buy", **Then** quantity
   is empty, the price is prefilled with today's dealer selling price for that asset
   (what a buyer pays), the date is today, and the user can change any of them.
3. **Given** a valid purchase, **When** the user saves it, **Then** the Overview shows
   the asset with quantity held, total cost, value at today's dealer buying price, and
   gain or loss in lira and percent, together with that price's source and age.
4. **Given** the Overview with holdings, **Then** it starts with the total value of all
   holdings and the total gain or loss, in lira and percent.
5. **Given** a gain or a loss, **Then** it is shown with a sign and a word or symbol, not
   by colour alone.

---

### User Story 2 - Add purchases from the past (Priority: P1)

Most people start using the app with savings they already have. They enter what they
bought years ago at the price they paid then: "10 grams on 3 March 2024 at 2,450 lira a
gram". The app counts it exactly like a purchase made today.

**Why this priority**: Without past purchases, existing savers cannot use the app at
all; this is part of the minimum useful product, not an extra.

**Independent Test**: Add a purchase dated two years ago with its own price, and check
that holdings, cost and gain include it and that the transaction list shows its date.

**Acceptance Scenarios**:

1. **Given** the add form, **When** the user sets a past date, **Then** the price is not
   changed automatically; the user enters the price they paid.
2. **Given** a date in the future, **When** the user tries to save, **Then** saving is
   refused with a plain explanation.
3. **Given** purchases on different dates at different prices, **Then** the cost of the
   holding is the sum of what was paid, and the average cost per unit is that total
   divided by the quantity held.

---

### User Story 3 - Sell, and never sell what you do not have (Priority: P2)

When the person sells part of their savings, they record it: "sold 1 quarter coin at
10,100 lira". The holding goes down; the app refuses a sale that would leave less than
nothing, at any point in time.

**Why this priority**: Real savings move both ways. Less urgent than buying because
many savers only add, but needed for an honest picture.

**Independent Test**: With 2 quarter coins held, sell 1 and check the holding is 1 with
the cost reduced in proportion; then try to sell 5 and check it is refused.

**Acceptance Scenarios**:

1. **Given** the add form with "sell", **Then** the price is prefilled with today's
   dealer buying price (what a seller receives), and the form shows how much is held.
2. **Given** a sale of part of a holding, **When** it is saved, **Then** the quantity
   held goes down and the remaining cost goes down at the average cost per unit, so the
   average cost of what remains does not change.
3. **Given** a sale larger than the quantity held on its date, **When** the user tries
   to save, **Then** saving is refused and the message says how much was held on that
   date.
4. **Given** a sold-out asset (quantity zero), **Then** it no longer appears among the
   Overview holdings; its transactions remain in the All transactions list, from which
   its detail view (with realised gain) opens.

---

### User Story 4 - Fix mistakes: edit and delete with undo (Priority: P2)

The person notices a typo in a purchase, or entered the same purchase twice. They open
the asset, see its transactions, correct one and delete the other, and can take the
deletion back right away.

**Why this priority**: Manual entry always has mistakes; a ledger that cannot be fixed
cannot be trusted.

**Independent Test**: Edit the quantity of a purchase and check the holding updates;
delete a purchase, undo, and check it is back unchanged.

**Acceptance Scenarios**:

1. **Given** the Overview, **When** the user taps a holding, **Then** a detail view lists
   that asset's transactions, newest first, each with date, buy or sell, quantity, unit
   price, total and note.
2. **Given** a transaction, **When** the user edits and saves it, **Then** every value
   derived from it updates at once.
3. **Given** a transaction, **When** the user deletes it, **Then** it disappears and an
   undo action is offered for a few seconds; undo restores it exactly.
4. **Given** an edit or deletion that would make any later sale exceed what was held,
   **When** the user tries it, **Then** it is refused with a plain explanation, and
   nothing changes.

---

### User Story 5 - Today's prices, one step away (Priority: P3)

The price board from the first version stays available for people who want to check a
rate, but it is no longer the home screen.

**Why this priority**: Useful and already built; only its place changes.

**Independent Test**: From the Overview, open the price list and check it behaves as in
feature 001 (sources, ages, refresh).

**Acceptance Scenarios**:

1. **Given** the Overview (with or without holdings), **When** the user chooses
   "Today's prices", **Then** the price list of feature 001 opens with all its behaviour,
   and back returns to the Overview.

---

### Edge Cases

- **Offline or stale prices**: holding values use the last known dealer buying price,
  each marked with its source and age; when any price used is stale the total says so.
- **No price ever fetched for a held asset**: the holding shows quantity and cost, its
  value reads "no price yet" in words, and the total value says it leaves that asset out
  (it is never counted as zero).
- **Prefill without a price**: when there is no price for the asset, the price field
  starts empty.
- **Invalid input**: zero or negative quantity or price, more decimals than the asset
  allows, or a non-number is refused at the field with a plain message.
- **Same-day buy and sell**: transactions on the same date keep the order they were
  entered in when checking that a sale is covered.
- **Very large or long histories**: hundreds of transactions keep the Overview and the
  detail view responsive (see SC-004).
- **Locale**: numbers are typed and shown in the active locale's format (Turkish
  "1.234,56", English "1,234.56"), and both decimal separators are accepted on input.
- **Gifts or inherited gold**: a price of zero is not allowed, so the user enters what it
  was worth when received; remaining cost is therefore always positive and percent gain
  always defined.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Users MUST be able to record a buy or sell transaction for any v1 asset
  with: date, quantity, unit price in Turkish lira, and an optional note (up to 200
  characters).
- **FR-002**: Quantity MUST be positive and use the asset's unit: grams with up to 2
  decimals for gram gold; whole coins for quarter, half, full and Republic gold; up to 2
  decimals for currencies.
- **FR-003**: Unit price MUST be positive, with up to 2 decimals (kuruş). The form MUST
  show the transaction total (quantity × unit price) while typing.
- **FR-004**: The date MUST default to today and MAY be any past date; future dates MUST
  be refused.
- **FR-005**: For a buy, the unit price MUST be prefilled with today's dealer selling
  (ask) price; for a sell, with today's dealer buying (bid) price. The prefill MUST be
  editable, MUST name its source, and MUST be left empty when no price is known. Changing
  the date MUST NOT change the price.
- **FR-006**: A sell MUST be refused when it exceeds the quantity held on its date,
  counting transactions in date order and, within one date, in entry order. The same check
  MUST apply to every edit and deletion, for all later transactions of that asset.
- **FR-007**: Holdings MUST be derived from transactions every time and MUST NOT be
  stored separately. For each asset: quantity held, remaining cost, average cost per unit
  (remaining cost ÷ quantity), value (quantity × today's dealer buying price), gain or
  loss (value − remaining cost) in lira and as a percent of remaining cost.
- **FR-008**: Cost MUST follow the average cost method: a buy adds what was paid; a sell
  removes cost at the average cost per unit at that moment.
- **FR-009**: The Overview MUST show: the total value of all holdings and the total gain
  or loss (lira and percent), then one row per asset with a quantity above zero, each
  with quantity, value, gain or loss and the price's source and age.
- **FR-010**: Every gain or loss MUST carry a sign and a word or symbol for direction, in
  addition to any colour, and MUST be read out as gain or loss by screen readers.
- **FR-011**: With no transactions, the Overview MUST show one sentence and one action to
  add the first purchase, plus a way to open today's prices.
- **FR-012**: Users MUST be able to open a holding and see its transactions, newest
  first, and edit or delete any of them.
- **FR-012a**: An "All transactions" list MUST be reachable from the Overview in one
  step: every transaction of every asset, newest first (date, then entry order), each with
  asset, side, quantity, unit price and total. Tapping one MUST allow editing or deleting
  it and MUST lead to its asset's detail view, including for sold-out assets.
- **FR-012b**: An asset's detail view MUST also show its realised gain or loss: for each
  sale, sale proceeds minus the cost removed at the average cost per unit (FR-008), summed
  over all sales, in lira. The Overview MUST NOT include it.
- **FR-013**: After a deletion, an undo action MUST be offered for at least 5 seconds;
  undo MUST restore the transaction exactly.
- **FR-014**: Today's price list (feature 001) MUST be reachable from the Overview in one
  step and keep all its behaviour.
- **FR-015**: All values MUST be available offline using the last known prices, with
  stale prices marked as in feature 001. A held asset with no price MUST be shown as "no
  price yet" and left out of the total value, which MUST say so.
- **FR-016**: Money and quantity calculations MUST be exact: no rounding until display,
  and displayed totals MUST equal the sum of their displayed parts' underlying values.
- **FR-017**: Transactions MUST be kept only on the device and survive app restarts and
  updates.
- **FR-018**: All new text MUST be in Turkish and English, numbers MUST be typed and
  shown in the active locale's format, and every new control MUST meet feature 001's
  accessibility bar (labels, font scaling, 48dp targets, AA contrast).
- **FR-019**: All values in this feature MUST be in Turkish lira; no other yardstick is
  offered yet.

### Key Entities *(include if feature involves data)*

- **Transaction**: one buy or sell of one asset. Asset, side (buy or sell), date, quantity,
  unit price in lira, optional note, and the moment it was entered (to order same-day
  transactions). The only stored record of the user's savings.
- **Holding** (derived, never stored): per asset, from its transactions: quantity held,
  remaining cost, average cost per unit, realised gain or loss from sales; combined with the asset's current price: value,
  gain or loss, price source and age.
- **Portfolio summary** (derived): total value of holdings that have a price, total
  remaining cost of those holdings, total gain or loss, and whether any price used is
  stale or missing.
- **Asset** and **Quote**: as defined in feature 001.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can record a purchase dated today in under 20 seconds and in at most
  5 interactions after opening the add form (asset, quantity, save, with defaults kept).
- **SC-002**: A user can record a purchase from two years ago with its own price in under
  40 seconds.
- **SC-003**: For any sequence of buys and sells, quantity held, cost, value and gain
  match a hand calculation to the kuruş.
- **SC-004**: With 500 transactions, the Overview and an asset's detail view open in
  under 1 second.
- **SC-005**: 100% of attempts to sell more than is held, or to edit or delete into that
  state, are refused, and no stored data changes.
- **SC-006**: Offline, the Overview shows holdings with their last known values and ages
  in under 1 second after opening the app.

## Assumptions

- Prices paid are entered per unit, in lira, including any dealer margin; separate fees
  or commissions are not tracked.
- Realised gain appears only in an asset's detail view (Clarifications); the Overview
  totals cover what is held now.
- Quantity precision (2 decimals for grams and currencies, whole coins) matches how
  Turkish dealers sell these assets; jewellery-grade fractions are out of scope.
- Holdings are valued at the dealer buying (bid) price, as decided in feature 001: what
  the user would get if they sold today.
- One user, one device; no categories, accounts or multiple portfolios.
- Notes are plain text and never leave the device.
- Choosing another yardstick, goals, export and import, inflation and any historical
  market price are later features; this feature needs no network access beyond feature
  001's price fetching.
