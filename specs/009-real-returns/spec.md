# Feature Specification: Real Returns Against Inflation

**Feature Branch**: `009-real-returns`

**Created**: 2026-12-12

**Status**: Draft

## Clarifications

### Session 2026-12-12

- Q: Which inflation figure, and from where? → A: Turkey's consumer price index as
  Eurostat publishes it (HICP, all items, monthly, from TurkStat data). It is the only
  monthly Turkish index found that is open, needs no key and is free to reuse (CC BY
  4.0). TCMB EVDS needs a key; FRED's copy stops in 2025. The index ships inside the
  app and is refreshed with each release, as constitution III allows, so this feature
  adds no network request.
- Q: In which yardstick is the real return shown? → A: Only in lira. Inflation is the
  lira's own loss of value. Dollar, euro and gram-gold views already answer "against
  what?" in their own terms.
- Q: Where does it appear? → A: One quiet line under the change on Overview, and one
  figure on an asset's page. A tap explains the figure and names the index and period.
  The owner left the details to the implementer ("evet devam edelim sırasıyla").

**Input**: roadmap "Real returns against inflation (CPI)" (v1, lowest priority);
constitution III: "Real (inflation-adjusted) returns MUST name the index and period
used. Inflation data MAY ship inside the app and be updated with releases."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See whether savings beat inflation (Priority: P1)

The person bought gram gold in March 2023 and dollars in 2024. Overview, in lira, shows
"+%64,2" in green. Under it a line reads "Enflasyona göre ≈ +%8,1", or "Enflasyona göre
≈ −%4,3" in red. Now they know whether they gained, or only kept up with prices.

**Why this priority**: in a high-inflation economy a lira gain can be a real loss.
Showing that difference is the reason the app exists (constitution III).

**Independent Test**: with one backdated buy, compare the line with a hand calculation
from the published index (quickstart step 3).

**Acceptance Scenarios**:

1. **Given** the yardstick is ₺ and a gain is shown, **Then** a line under it shows the
   real return as a percent with "≈", a direction glyph, and gain or loss colour.
2. **Given** the yardstick is $, €, or gr, **Then** the line is not shown.
3. **Given** a holding bought after the last month of the index, **Then** its cost
   counts at face value. The explanation says which month the index runs to.
4. **Given** no holding has a cost, or nothing is priced, **Then** the line is not shown.

---

### User Story 2 - Understand and check the number (Priority: P2)

The person taps the line. A sheet says, in plain words, what was done: each purchase's
cost was raised by the price rise from its month to the index's last month, then
compared with today's value. It names the index, the base, the source, and the period
(for example "Mart 2023 – Ekim 2026"). It also says the figure is approximate and why.

**Why this priority**: constitution II asks that every figure be verifiable, and
constitution III asks that the index and period be named.

**Independent Test**: open the sheet and read the index name, source link, and period
(quickstart step 4).

**Acceptance Scenarios**:

1. **Given** the line is shown, **When** it is tapped, **Then** a sheet opens with:
   - the real return in lira and percent;
   - the cost in today's lira;
   - the period;
   - the index name and source with a link;
   - the month the bundled data ends;
   - a note that monthly averages make the figure approximate.
2. **Given** TalkBack, **Then** the line reads as one sentence ("Enflasyona göre
   yaklaşık yüzde 8,1 kazanç, dokunarak açıklamayı aç") and is a button.

---

### User Story 3 - Per asset (Priority: P3)

On an asset's page in lira, a figure "Enflasyona göre" sits beside the others, showing
that holding's real gain and percent.

**Why this priority**: useful to see which asset kept its value, but the total matters
more.

**Independent Test**: on an asset page, read the figure and check it against the sheet's
method (quickstart step 5).

**Acceptance Scenarios**:

1. **Given** the yardstick is ₺ and the asset has a cost, **Then** a "Enflasyona göre"
   figure shows the real gain and percent with "≈".
2. **Given** another yardstick, **Then** the figure is not shown.

### Edge Cases

- A transaction dated before the index starts (2005-01) cannot be adjusted. The real
  return is not shown, and the sheet says so. In practice history begins in 2005.
- A transaction dated after the index's last month uses factor 1: no inflation is
  counted for it. The explanation names the last month.
- Sales reduce the real cost in proportion, as average cost already does (002). Realised
  real gains are out of scope.
- If the bundled index cannot be read, the line is simply not shown and nothing breaks.
  A unit test guards the file.
- Large text: the line wraps; it never pushes the yardstick switch off its row.
- Dark theme, TR/EN: as elsewhere.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST ship a monthly consumer price index for Turkey from 2005-01
  to the latest month published at release time, with its name, base, source, licence
  and dataset id. Values MUST be kept exactly as published.
- **FR-002**: The index MUST be refreshable before a release by one script. That script
  is the only code that contacts the source. The app MUST NOT request inflation data.
- **FR-003**: Each transaction's lira amount MUST be scaled by
  `index(last month) ÷ index(transaction month)`. The adjusted amounts MUST go through
  the same average-cost fold as lira (002), giving the remaining position's cost in
  today's lira. A transaction after the last month MUST use factor 1.
- **FR-004**: The real gain MUST be today's value minus that cost, and the real percent
  MUST be the gain divided by that cost. Both MUST be exact fractions, rounded only for
  display.
- **FR-005**: The real return MUST be shown only when the yardstick is lira, a value and
  a cost exist, and every held transaction can be adjusted.
- **FR-006**: The figure MUST be marked approximate ("≈"). It MUST name the index and
  the period, from the earliest held transaction's month to the index's last month, in
  the explanation sheet (constitution III).
- **FR-007**: Overview MUST show the real return as one line under the change; a tap
  MUST open the explanation (US2).
- **FR-008**: An asset's page MUST show the asset's real gain and percent in lira (US3).
- **FR-009**: The index MUST be listed with the history sources: name, the range it
  covers, "ships with the app", and a link.
- **FR-010**: TR and EN strings; TalkBack labels as full sentences; dark theme; large
  text.

### Key Entities

- **Price index**: name, base, source, licence, last month, and value per month (an
  exact decimal, two linked series).
- **Real return**: cost in today's lira, real gain, real percent, first month, last
  month, approximate.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For a one-purchase portfolio, the shown real percent matches a hand
  calculation from the published index to the shown precision (0.1 point).
- **SC-002**: The sheet names the index, the source and both ends of the period every
  time it opens.
- **SC-003**: The app makes no new network request (same URL list as before).
- **SC-004**: APK growth under 30 KB.
- **SC-005**: The yardstick switch stays on its row, and no figure is cut, at the
  largest font size.

## Assumptions

- Monthly HICP for Turkey is close enough to TurkStat's own TÜFE for a personal
  savings app. The sheet names exactly which index is used.
- The value side is today's market value, and the cost side is in last-index-month
  lira. Months after the index's last month are not counted, which is why the figure is
  "≈" and why the sheet names the last month.
- Realised real gains, per-transaction real figures, and other countries' indices are
  out of scope.
