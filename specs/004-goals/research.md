# Research: Goals in Their Own Unit

No unknowns remained after the spec's clarifications. These notes fix the design choices
the spec leaves open. No new dependency.

## R1. Storage

**Decision**: migration 4 adds one table, `goals` (data-model.md). The target is stored
as an integer scaled by the asset's `quantityDecimals`, exactly like
`transactions.quantity`; the target month as `YYYY-MM` text or null.

**Rationale**: the same scaled-integer rule as transactions keeps goal and holding
quantities directly comparable with no rounding (SC-002).

**Alternatives**: a JSON blob in `settings` (rejected: no constraints, harder export later).

## R2. Progress is derived from the ledger

**Decision**: progress uses the ledger store's positions, the same folded quantities
Overview shows. A pure function `progress(target, held)` returns the state (`short`,
`reached`, `over`), what is left or over, and the track fill. No prices are read.

**Rationale**: FR-003 forbids storing progress; reading the positions already in memory
updates goals on every transaction change for free (FR-006, SC-003) and works offline
with no prices (FR-012).

**Alternatives**: recomputing from transactions per goal (rejected: duplicates the fold).

## R3. How a goal's quantity reads

**Decision**:
- Currencies: `3.200 / 5.000 EUR`, caption `1.800 EUR kaldı`.
- Gram gold: `12,5 / 20 gr`, caption `7,5 gr kaldı`.
- Coins use the coin's short noun as DESIGN.md shows: `12 / 20 çeyrek`, `8 çeyrek kaldı`;
  in English `12 / 20 quarters`, `1 quarter left` (one/other forms, chosen by the number).
- Held quantities show the asset's decimals only when not whole (`12 / 20 gr`,
  `12,5 / 20 gr`), as quantities already do in 002.

**Rationale**: DESIGN.md's goal block reads "12 / 20 çeyrek"; "adet" would hide which
coin the goal counts.

## R4. Deleting a goal

**Decision**: the edit sheet has a delete action; the goal disappears at once and a
snackbar offers undo for 6 seconds, the same pattern as deleting a transaction in 002.
The spec's FR-007 is reworded to match ("can be undone" in place of "asks for
confirmation").

**Rationale**: one deletion pattern in the app; undo protects better than a dialog and
costs no extra tap. The existing snackbar is generalised to take its message and undo
action as props.

**Alternatives**: a confirmation dialog (rejected: a second pattern for the same act).

## R5. The goal sheet

**Decision**: a bottom sheet like the transaction sheet:
- name (required, trimmed, at most 60 characters);
- asset: the eight catalog assets on the wrapping segmented control 002 uses;
- target quantity, parsed with 002's `parseQuantity` and the asset's decimals;
- optional target month: the Android date dialog with no upper limit and today as the
  lower limit for a new date; only the month is kept. A "Remove date" link clears it.
  An existing past month is kept as is.
- one primary button (Add goal / Save).

Errors appear under their field, as in 002 (FR-010). Changing the asset re-validates the
target (a coin goal cannot keep "12,5").

## R6. Goals tab layout

**Decision**: headline "Hedefler"; empty state: one sentence and a primary "Add your
first goal"; otherwise goal blocks in creation order and an extended FAB "Hedef ekle"
like Overview's. Tapping a block opens it in the edit sheet. Each block is one
accessible element read as one sentence (FR-011), with "Edit" as its action hint.

## R7. Target month text

**Decision**: shown as a caption line "Hedef tarihi: Haziran 2028" / "Target: June 2028",
month names from the app's own TR/EN catalog (the app uses no `Intl` elsewhere). No
colours or warnings for past months.

**Rationale**: a fixed prefix avoids Turkish suffix harmony ("'e/'a kadar"), which would
need rules per month.
