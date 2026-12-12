# Feature Specification: Goals in Their Own Unit

**Feature Branch**: `004-goals`

**Created**: 2026-12-12

**Status**: Draft

## Clarifications

### Session 2026-12-12

- Q: When several goals use the same asset, what does each count? → A: Each goal counts
  the whole holding of its asset. When the user spends the coins on a goal, they delete
  that goal, and what is left counts towards the next one.
- Q: What does a lira goal count, given the app tracks no cash? → A: There are no lira
  goals; a goal's asset is one of the eight catalog assets.

**Input**: User description: "Goals in their own unit (constitution Principle IV). The user sets savings goals with a name and a target amount in any supported asset unit: lira, a currency (USD, EUR, GBP), gram gold, or a coin (quarter, half, full, Republic), for example "Ev için 20 çeyrek" or "Tatil 5.000 EUR". Progress is counted in the goal's own unit, never converted to lira, from what the user actually holds of that asset (derived from transactions, as holdings are). The Goals tab (already in the bottom navigation, currently a placeholder) lists goal blocks as DESIGN.md describes: name, progress in its own unit (figure-l, "12 / 20 çeyrek"), a progress track filled with the asset's color, and one caption saying what is left ("8 çeyrek kaldı") or that the goal is reached. The user can add, edit and delete goals; an optional target date may be shown but no reminders or notifications. Goals are stored on the device only. Empty, reached, over-target and asset-sold-down states are covered; TR/EN, dark theme, large text and TalkBack as in earlier features. The yardstick does not change a goal's unit. Export/import and inflation remain later features."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A goal counted the way I save (Priority: P1)

A person saves quarter gold coins for a house. They do not think "I need 250,000 lira";
they think "I need 20 quarters". On the Goals tab they add a goal named "Ev", pick
quarter gold and type 20. The goal shows "12 / 20 çeyrek", a bar filled a little over
half in gold color, and "8 çeyrek kaldı". When they record another quarter purchase, the
goal reads 13 without them touching it.

**Why this priority**: This is the constitution's Principle IV and the whole reason for
the feature; everything else refines it.

**Independent Test**: With holdings recorded, add a goal in a held asset and check that
progress equals the held quantity of that asset, in that asset's unit; add a purchase or
a sale and check the goal follows.

**Acceptance Scenarios**:

1. **Given** no goals, **When** the user opens the Goals tab, **Then** one sentence says
   what goals are for and a primary action adds the first goal.
2. **Given** the user adds a goal with a name, an asset and a target quantity, **Then** a
   goal block shows the name, "held / target" in the asset's own unit, a progress track
   in the asset's color and a caption with what is left.
3. **Given** a goal exists, **When** a purchase or sale of its asset is added, edited or
   deleted, **Then** the goal's progress updates on its own.
4. **Given** any yardstick is chosen, **Then** goal figures stay in the goal's own unit;
   the yardstick never converts them.
5. **Given** a goal in an asset the user holds none of, **Then** it shows "0 / target"
   and an empty track, not an error.

---

### User Story 2 - Reaching, passing and falling back (Priority: P2)

The person reaches 20 quarters: the goal says it is reached. They buy two more: it says
22 / 20 and that they are 2 over. Later they sell five: it reads 17 / 20 and "3 çeyrek
kaldı" again. The goal tells the truth about today, without celebration or alarms.

**Why this priority**: Without these states the progress number is ambiguous exactly when
it matters most.

**Independent Test**: Move one goal's held quantity below, to, above and back below its
target with transactions and check the caption and track in each state.

**Acceptance Scenarios**:

1. **Given** held equals the target, **Then** the track is full and the caption says the
   goal is reached.
2. **Given** held exceeds the target, **Then** the track is full, the figure shows the
   real held amount ("22 / 20") and the caption says how much over.
3. **Given** a reached goal and then a sale below the target, **Then** the goal shows
   what is left again; nothing about the earlier reaching is kept.

---

### User Story 3 - Change my mind (Priority: P2)

The person decides the house needs 25 quarters, renames "Ev" to "Ev peşinatı", and adds
a target date of June 2028. Later they delete a goal they gave up on.

**Why this priority**: Goals change; a goal that cannot be edited is soon wrong.

**Independent Test**: Edit each field of a goal, check the block updates; delete a goal
and check it is gone after restart, with holdings untouched.

**Acceptance Scenarios**:

1. **Given** a goal, **When** the user taps it, **Then** they can change its name,
   asset, target and target date.
2. **Given** the user deletes a goal, **Then** it disappears, can be undone for a few
   seconds, and no transaction or holding changes.
3. **Given** a goal with a target date, **Then** the date is shown in the block as plain
   text ("Haziran 2028'e kadar"); no reminder or notification is ever sent.
4. **Given** the app is closed and reopened, **Then** every goal is as the user left it.

---

### Edge Cases

- **Several goals on the same asset**: with "Ev 20 çeyrek", "Düğün 10 çeyrek" and 12
  quarters held, both read 12; Düğün is reached and Ev shows 8 left. Spending the coins
  and deleting the goal leaves the rest for the other.
- **Lira**: not offered as a goal asset, since the app tracks no cash.
- **Fractional quantities**: grams and currencies may be fractional ("12,5 / 20 gr");
  coins are whole numbers. Targets follow the asset's own decimals.
- **Target of zero or empty name**: not accepted; the form says what is missing.
- **Very long names**: shown in full on two lines at most, then shortened.
- **Target date in the past**: allowed and shown as is ("Mart 2026'ya kadar"); no
  warning colors.
- **Asset sold to zero**: the goal reads "0 / target", it is not deleted.
- **Many goals**: the list scrolls; goals appear in the order they were created.
- **No prices / offline**: goals need no prices; they work fully offline.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Goals tab MUST list the user's goals, or an empty state with one
  sentence and a primary action to add the first goal.
- **FR-002**: A goal MUST have a name, an asset from the app's catalog (US dollar, euro,
  pound sterling, gram gold, quarter, half, full, Republic gold coin), a target quantity
  greater than zero in that asset's unit, and optionally a target month.
- **FR-003**: A goal's progress MUST be the quantity of its asset the user holds today,
  derived from transactions the same way holdings are, never stored separately.
- **FR-004**: Progress MUST be shown in the asset's own unit ("12 / 20 çeyrek",
  "3.200 / 5.000 EUR", "12,5 / 20 gr") and MUST NOT be converted by the yardstick.
- **FR-005**: Each goal block MUST show the name, held / target, a progress track filled
  in the asset's color in proportion to held ÷ target (capped at full), and one caption:
  what is left, "reached", or how much over.
- **FR-006**: Adding, editing or deleting a transaction MUST update every goal on its
  asset without other action.
- **FR-007**: The user MUST be able to add, edit (name, asset, target, target month) and
  delete a goal; a deletion can be undone for a few seconds, as with transactions, and
  never changes transactions.
- **FR-008**: Goals MUST be stored only on the device and kept across restarts.
- **FR-009**: The target month, when set, MUST be shown as plain text; the app MUST NOT
  send reminders or notifications.
- **FR-010**: Invalid input (empty name, target zero or below, more decimals than the
  asset allows) MUST be refused with a message saying what to fix.
- **FR-011**: All new text MUST be in Turkish and English; the goal block MUST read as one
  sentence to a screen reader ("Ev: 12 of 20 quarters, 8 left"); the layout MUST hold at
  the largest font size and in dark theme.
- **FR-012**: Goals MUST work fully offline and with no prices loaded.
- **FR-013**: Several goals MAY use the same asset; each MUST count the whole holding of
  that asset, independently of the others.
- **FR-014**: Lira MUST NOT be offered as a goal asset; the asset picker lists only the
  catalog assets of FR-002.

### Key Entities

- **Goal**: name, asset, target quantity in the asset's unit, optional target month,
  creation order. Progress is derived, not stored.
- **Holding** (existing): the quantity of an asset held today, derived from transactions.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user adds their first goal from the empty Goals tab in under 30 seconds
  and three fields.
- **SC-002**: For every goal, the held figure equals the asset's held quantity shown on
  Overview, exactly, in 100% of checks.
- **SC-003**: After a purchase or sale is saved, the Goals tab shows the new progress the
  next time it is seen, with no refresh action.
- **SC-004**: The Goals tab opens in under half a second with 20 goals and 500
  transactions.
- **SC-005**: Every goal figure carries its unit; no goal figure is ever shown in the
  yardstick or in lira unless the goal itself is in lira.

## Assumptions

- A goal counts one asset only. Different gold forms are not combined (a quarter is not
  counted towards a gram goal), because the constitution measures progress in the goal's
  own unit and coin gold content varies.
- No history or chart of progress over time; the goal shows today only.
- Goals are not shown on Overview in this feature; the Goals tab is their home.
- Export and import of goals come with the later export feature.
- The order of goals is creation order; manual reordering is not included.
