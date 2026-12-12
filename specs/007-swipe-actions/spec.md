# Feature Specification: Swipe to Edit or Delete

**Feature Branch**: `007-swipe-actions`

**Created**: 2026-12-12

**Status**: Draft

## Clarifications

### Session 2026-12-12

The owner asked for this round to run without questions; these were decided in the
spirit of the constitution and are open to change.

- Q: Where? → A: Goal blocks on Goals, and transaction rows on an asset's page. The
  all-transactions list stays a list that opens assets.
- Q: Which way does what? → A: Swipe left (towards the start) deletes; swipe right
  edits. This is the common Android mail and list convention.
- Q: Confirmation? → A: None; delete offers Undo for 6 seconds, as the sheet's Delete
  does today.
- Q: Accessible alternative? → A: Tap still opens edit; screen readers get a "Delete"
  action on each row, so no gesture is ever required.

**Input**: roadmap "Swipe a goal (and maybe a transaction) to edit or delete, with
accessible alternatives" (v1).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Delete or edit a goal with one gesture (Priority: P1)

The person reached a goal and spent it. On Goals they swipe its block to the left; it
slides away, the goal is gone and "Hedef silindi. Geri al" shows. Swiping another block
to the right opens it for editing.

**Why this priority**: the owner asked for it; goals are few and large, a natural fit.

**Independent Test**: swipe left past the threshold → goal deleted with Undo; Undo
restores it; swipe right → edit sheet; a short swipe springs back and does nothing.

**Acceptance Scenarios**:

1. **Given** a goal, **When** swiped left past about a third of its width and released,
   **Then** it is deleted and Undo is offered.
2. **Given** a goal, **When** swiped right past the same threshold, **Then** its edit
   sheet opens and the block returns to place.
3. **Given** a swipe that stops short, **Then** the block springs back; nothing changes.
4. **Given** a mostly vertical drag, **Then** the list scrolls and the block does not move.

---

### User Story 2 - The same on an asset's transactions (Priority: P2)

On an asset's page, swiping a transaction left deletes it with Undo; right opens it.
If deleting it would leave a later sale larger than the holding, the row returns and the
page says why.

**Acceptance Scenarios**:

1. **Given** a purchase that no sale depends on, **When** swiped left, **Then** it is
   deleted with Undo, and the holding updates.
2. **Given** a purchase a later sale needs, **When** swiped left, **Then** the row
   returns and the sale-rule sentence shows above the list.

---

### Edge Cases

- **Reduce motion on**: rows move with the finger but snap without animation.
- **While the behind-the-row label shows**: "Sil" in the loss colour on the right, or
  "Düzenle" on the left, so the outcome is visible before release.
- **Screen reader**: the row reads as before, plus a "Delete" action.
- **Largest font**: thresholds follow the row width, not text size.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Goal blocks and asset-page transaction rows MUST follow a horizontal drag
  and show what release will do: Delete (left drag) or Edit (right drag).
- **FR-002**: Releasing past 35% of the row width (at most 140 dp) MUST perform the
  action; less MUST spring back with no change.
- **FR-003**: Delete MUST behave exactly like the sheet's Delete, including Undo and the
  sale rule; a refused delete MUST return the row and say why.
- **FR-004**: Vertical scrolling MUST keep working; a drag counts as a swipe only when
  clearly horizontal.
- **FR-005**: Tap MUST still open edit; each row MUST expose a screen-reader Delete
  action.
- **FR-006**: Reduce motion MUST remove the animations; TR/EN labels; colours from
  tokens; no new package.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Deleting a goal takes one gesture instead of three taps.
- **SC-002**: In ten vertical scrolls over the lists, no row moves sideways.
- **SC-003**: No new package or permission; APK growth under 20 KB.

## Assumptions

- No haptic feedback: the app does not ask for the vibrate permission.
