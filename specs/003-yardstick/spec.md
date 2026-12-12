# Feature Specification: Your Yardstick

**Feature Branch**: `003-yardstick`

**Created**: 2026-12-12

**Status**: Draft

## Clarifications

### Session 2026-12-12

- Q: Which price converts values into the yardstick? → A: The midpoint of buying and
  selling (or the published reference rate) on both ends, today and on past dates.
- Q: Do transaction rows show the yardstick too? → A: Yes. The lira amount paid stays,
  and under it the total converted at that unit's price on the transaction's date.

**Input**: User description: "Your yardstick. The user chooses the unit their savings are measured in: Turkish lira (default), US dollar, euro or gram gold. A segmented switch directly under the Overview figure (₺ · $ · € · gr) changes every value on every screen at once: total value, holding values, cost, gain or loss in amount and percent, asset detail and transaction amounts. No screen may silently fall back to lira, and every figure shows its unit. The choice is remembered on the device. Today's values convert at today's prices, shown with their source and age and marked when stale; this works offline with the last known prices. Cost and gain in the yardstick are computed from what was actually paid, converted at the yardstick's price on each transaction's date (constitution Principle III): for USD and EUR the TCMB daily bulletin of that date (nearest earlier published day); for gram gold the monthly approximation already decided by the owner (World Bank monthly gold USD per troy ounce × TCMB USD/TRY ÷ 31.1035, see specs/001-foundation-prices/research.md R2), always labelled approximate with its inputs named, together with the PATCH amendment to Principle II that this decision requires. From install onward the app keeps one price per asset per day from its own fetches and prefers that exact record over the approximation for those dates. Historical rates are fetched once from those public sources, kept on the device for offline use, and never guessed: when a needed historical rate is not available yet (offline, first use) the yardstick cost and gain are shown as not available yet, with the lira values unchanged. The yardstick contrast line (for example "TL'de %41 arttı, gram altında %3 azaldı.") appears under the change line only when the change in lira and the change in the yardstick point in different directions. Goals, export and import, and inflation remain later features."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See my savings in the unit I think in (Priority: P1)

A person who saves in gold does not think "I have 480,000 lira"; they think "I have
about 110 grams". On the Overview they tap "gr" under the total, and every figure in the
app now speaks grams of gold: the total, each holding, the asset details and the
transaction list. Tomorrow the app opens in grams again.

**Why this priority**: This is the constitution's core promise ("see your savings in the
yardstick you choose"). Today's value in another unit needs no history, so it is the
smallest useful slice.

**Independent Test**: With a few holdings and prices loaded, switch the yardstick to each
unit and check that the total and every holding value equal the lira value divided by
that unit's price today, with the unit shown on every figure; restart the app and check
the choice is kept.

**Acceptance Scenarios**:

1. **Given** the Overview with holdings, **Then** a switch with four choices (₺, $, €,
   gr) sits directly under the total, with lira selected on first use.
2. **Given** the user selects a unit, **Then** the total value, every holding's value,
   the asset detail views and the transaction list show their figures in that unit, each
   with the unit's symbol, without opening any other screen.
3. **Given** a unit other than lira, **Then** today's value in that unit is shown with the
   source and age of the price used to convert it, marked stale when that price is stale.
4. **Given** the user closes and reopens the app, **Then** the last chosen unit is
   selected and used everywhere.
5. **Given** lira is selected, **Then** every screen looks and calculates exactly as it
   did before this feature.

---

### User Story 2 - An honest gain, measured in my unit (Priority: P1)

The same person bought 10 grams in 2023 for 18,000 lira. In lira they are far ahead; but
was that money worth more in dollars back then? With "$" selected, the app converts what
they paid at the dollar's price on the day they paid it, and compares it with what the
gold is worth in dollars today. The gain or loss they see is the one that is true in
dollars.

**Why this priority**: A yardstick that only divides today's value is half a feature:
the gain would still be a lira gain in disguise. Principle III requires returns in the
chosen unit, from what was paid at the purchase date's prices.

**Independent Test**: Record purchases on dates whose dollar and gold prices are known,
select each unit, and check that cost and gain match a hand calculation using those
dates' prices; for gold-yardstick figures that use a monthly approximation, check that
they are marked approximate and that their inputs can be seen.

**Acceptance Scenarios**:

1. **Given** a unit other than lira, **Then** each holding's cost in that unit is the
   sum, over its transactions, of what was paid converted at that unit's price on each
   transaction's date, following the average cost method of feature 002.
2. **Given** that cost, **Then** the gain or loss in that unit is today's value in that
   unit minus that cost, in amount and percent, with a sign and a word or symbol for
   direction.
3. **Given** a sale, **Then** its proceeds and its realised gain in the asset detail view
   are converted at that unit's price on the sale date.
4. **Given** a figure that depends on an approximate historical price, **Then** it is
   marked approximate, and the user can open an explanation that names the inputs used
   (which month, which sources).
5. **Given** a needed historical price that is not on the device yet, **Then** the cost
   and gain in that unit read "not available yet" in words, the value in that unit is
   still shown, and nothing is guessed.

---

### User Story 3 - When lira and my unit disagree (Priority: P2)

The person sees "+41%" in lira and assumes they did well. With "gr" selected, the
Overview adds one plain sentence under the change line: "TL'de %41 arttı, gram altında
%3 azaldı." The sentence appears only when it is true.

**Why this priority**: This sentence is why the app exists (Principle III rationale and
DESIGN.md's signature line), but it builds on Stories 1 and 2.

**Independent Test**: Arrange holdings whose lira gain is positive and gold gain is
negative, select "gr", and check the sentence appears with both directions in words;
select "₺", or arrange both to move the same way, and check it does not appear.

**Acceptance Scenarios**:

1. **Given** a unit other than lira, **When** the total change in lira and the total
   change in that unit point in different directions, **Then** one sentence under the
   change line states both, each with its percent, direction word and glyph.
2. **Given** both changes point the same way, either is zero, either is not available
   yet, or lira is selected, **Then** the sentence does not appear.

---

### User Story 4 - Historical prices that stay on the phone (Priority: P2)

The first time a unit other than lira needs history, the app downloads the historical
prices it needs in one go, says it is doing so, and keeps them. After that, the yardstick
works offline. From the day the app is installed, it also keeps its own daily record of
each unit's price, so later dates do not depend on an approximation.

**Why this priority**: Needed for Story 2 to work offline and keep working, but it is
plumbing the user rarely sees.

**Independent Test**: On a fresh install with past purchases, select "$" online and check
the historical prices are fetched once and their source and date range are listed; go
offline, restart, and check every yardstick figure is still shown.

**Acceptance Scenarios**:

1. **Given** no historical prices on the device, **When** a unit other than lira is
   selected online, **Then** the app fetches them, shows that it is doing so, and then
   fills in cost and gain.
2. **Given** historical prices on the device, **When** the app is offline, **Then** every
   yardstick figure is available as before.
3. **Given** the list of sources (feature 001), **Then** it also lists each historical
   price source with the date range it covers and when it was last updated.
4. **Given** a day on which the app fetched prices, **Then** the app keeps one price per
   yardstick unit for that day and uses it for transactions on that date when no
   published daily price exists.

---

### Edge Cases

- **No current price for the chosen unit**: the yardstick total cannot be computed; the
  Overview says "no dollar price yet" (or the unit's name) in words, keeps the switch,
  and does not show lira figures under the dollar label.
- **Holding without a current price** (feature 002): left out of the yardstick total,
  which says so, exactly as in lira.
- **Purchase today before the day's rate is published**: the most recent earlier
  published price is used, the same rule as for any date (nearest earlier published day).
- **Purchase on a weekend or holiday**: the nearest earlier published day's price is used.
- **Purchase in the current month, gold unit, before install**: no daily record exists
  and the month's approximation is not published yet; cost and gain in grams read "not
  available yet" until it is.
- **Dates before the historical data begins**: cost and gain in that unit read "not
  available" with the reason (the earliest date covered); this is never a guess.
- **Mixed exact and approximate inputs**: a holding or total that uses at least one
  approximate price is marked approximate as a whole.
- **Historical download fails**: the yardstick values (today's prices) are still shown,
  cost and gain read "not available yet", and the next refresh tries again.
- **Lira selected**: no historical prices are needed or fetched.
- **Gram gold as a holding and as the unit**: 10 grams held reads "10 gr" in the gram
  yardstick; its gain in grams is the quantity minus the grams the lira paid would have
  bought then.
- **Large text**: the switch and the contrast line follow feature 002's large-text
  layout; the switch stays one row of four 48dp targets.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Users MUST be able to choose the yardstick from: Turkish lira (default),
  US dollar, euro and gram gold, with a four-choice switch directly under the Overview
  total.
- **FR-002**: The chosen yardstick MUST be kept on the device and restored on every
  start.
- **FR-003**: Changing the yardstick MUST change, at once and on every screen, every
  total, value, cost, average cost, gain or loss (amount and percent) and realised gain.
  No screen may show another unit under the chosen unit's label, and every figure MUST
  show its unit.
- **FR-004**: Transaction entry and the record of each transaction stay in lira (what was
  actually paid). In the asset detail view and the All transactions list, each
  transaction row MUST keep its lira total and, when a unit other than lira is chosen,
  show under it the total in that unit, converted at that unit's price on its date
  (marked approximate or "not available yet" under FR-008 and FR-009). Today's price list
  (feature 001) stays a list of lira prices.
- **FR-005**: Today's value in the yardstick MUST be the lira value (feature 002, dealer
  buying price) divided by the yardstick's current price, which MUST be shown with its
  source and age and marked stale under feature 001's rules.
- **FR-006**: The yardstick's price, today and on past dates, MUST be the midpoint of its
  buying and selling prices (or the published reference rate where only one is given),
  so that both ends of a comparison use the same kind of price.
- **FR-007**: Cost in the yardstick MUST be computed per transaction: a buy adds what was
  paid divided by the yardstick's price on its date; a sale removes cost at the average
  cost per unit in the yardstick at that moment (feature 002's average cost method,
  applied to yardstick amounts). Gain is today's value minus that cost; percent is gain
  divided by cost. Realised gain is sale proceeds converted at the sale date minus the
  cost removed.
- **FR-008**: The price on a past date MUST be chosen in this order, and the first that
  exists is used:
  1. a published daily price for that date, or the nearest earlier published day;
  2. the app's own recorded price for that date (FR-010);
  3. for gram gold only, the monthly approximation (FR-009);
  4. otherwise none: the figure reads "not available yet" (or "not available" when the
     date is before the data begins), with the reason, and is never guessed.
- **FR-009**: The gram gold approximation for a month MUST be that month's published
  world gold price in US dollars per troy ounce, times that month's US dollar rate in
  lira, divided by 31.1035. Every figure that uses it MUST be marked approximate, and the
  user MUST be able to see which month and which sources it came from.
- **FR-010**: From install onward, the app MUST keep one price per yardstick unit per day
  from its own successful fetches, with its source, and keep it on the device.
- **FR-011**: Historical prices MUST be fetched from free public sources, kept on the
  device, and refreshed when newer data may exist. Their sources, covered date range and
  last update MUST appear in the sources list of feature 001.
- **FR-012**: Historical price requests MUST NOT reveal anything about the user: they
  MUST NOT name the user's transaction dates or assets, and MUST be the same for every
  user (a fixed range or a whole dataset).
- **FR-013**: Historical prices MUST be fetched only when a unit other than lira is
  chosen, and MUST NOT delay showing today's values.
- **FR-014**: When the total change in lira and the total change in the yardstick point
  in different directions (one up, one down), the Overview MUST show one sentence under
  the change line naming both, each with percent, direction word and glyph. Otherwise,
  and whenever lira is selected or either change is not available, it MUST NOT appear.
- **FR-015**: Yardstick calculations MUST be exact until display (feature 002 FR-016).
  Displayed precision: 2 decimals for dollars, euros and grams.
- **FR-016**: Everything MUST work offline with the prices already on the device,
  including the last known current price of the yardstick, marked as in feature 001.
- **FR-017**: All new text MUST be in Turkish and English; the switch and the contrast
  line MUST meet feature 001's accessibility bar, and screen readers MUST read the
  selected unit and each figure with its unit.
- **FR-018**: The constitution MUST receive the PATCH amendment to Principle II decided
  in feature 001 (research R2): a value derived from sourced data is allowed if it is
  labelled approximate and names its inputs.

### Key Entities *(include if feature involves data)*

- **Yardstick**: the chosen unit (lira, dollar, euro, gram gold), with its symbol and
  display precision. One per device, kept as a setting.
- **Historical price**: a yardstick unit's price in lira on a date (daily) or in a month
  (monthly gold input), with its source, and whether it is exact or an input to an
  approximation. Kept on the device; never user data.
- **Daily record**: the app's own price for a yardstick unit on a day it fetched prices,
  with source. Kept on the device.
- **Yardstick holding** (derived, never stored): a feature 002 holding expressed in the
  yardstick: value, cost, gain, percent, realised gain, and whether it is approximate or
  not available, with the reason.
- **Transaction**, **Holding**, **Portfolio summary**, **Asset**, **Quote**: as defined in
  features 001 and 002.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Switching the yardstick updates every figure on the current screen in under
  half a second with 500 transactions on the device.
- **SC-002**: For any set of transactions, value, cost, gain and realised gain in each
  unit match a hand calculation from the same dates' prices to the displayed precision.
- **SC-003**: 100% of figures that use an approximate price are marked approximate, and
  100% of figures without a needed price read "not available" instead of a number.
- **SC-004**: After the first historical download, every yardstick figure is available
  offline, and a cold start offline shows the Overview in the chosen unit in under 1
  second.
- **SC-005**: The first historical download completes in under 10 seconds on a typical
  mobile connection, and the app's install size grows by no more than 1 MB.
- **SC-006**: Every historical request the app makes is identical for any two users,
  checkable by reading the requests.

## Assumptions

- The four units match DESIGN.md's switch (₺ · $ · € · gr); pound sterling and coin
  units are not yardsticks in this feature.
- The midpoint price (FR-006) is used because historical sources publish reference or
  mid rates and the gold approximation has no dealer margin; comparing like with like
  matters more than the dealer's spread. Holdings themselves keep feature 002's dealer
  buying price in lira.
- The description named the central bank's per-date bulletins for dollar and euro.
  Asking for one date at a time would tell the source the user's transaction dates, which
  Principle I forbids, so FR-012 requires bulk requests the same for every user; the plan
  picks a public daily source that offers them, and names it.
- The owner's 2026-12-11 decision (feature 001 research R2) accepts the monthly gold
  approximation for dates before the app kept its own record; this feature carries it out.
- Lira values before the 2005 redenomination are out of scope: data starts no earlier
  than 2005, and earlier dates read "not available".
- Goals, export and import, and inflation remain later features.
