# Implementation Plan: Swipe to Edit or Delete

**Branch**: `007-swipe-actions` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

## Summary

A shared `SwipeRow` wraps goal blocks and asset-page transaction rows. It follows a
horizontal drag with React Native's own `PanResponder` and `Animated` (no gesture
package), shows "Düzenle" or "Sil" behind the row, and on release calls the same edit
and delete the screens already use. The decision (threshold, direction, horizontal
test) is a pure, tested module. Rows gain a screen-reader Delete action. The undo bar
gains a no-action form to show why a delete was refused.

## Technical Context

**Language/Version**: TypeScript 6 (strict), React Native 0.85

**Primary Dependencies**: unchanged (no gesture handler, no reanimated)

**Storage**: none

**Testing**: Jest for swipe.ts (contracts/swipe.md); emulator walkthrough

**Constraints**: native-driver transforms; reduce motion respected; tokens only

## Constitution Check

| Principle | How this plan complies |
|---|---|
| I. Private by Design | No data or network change |
| II. Honest Numbers | Delete goes through the ledger's sale rule; a refusal is shown, never bypassed |
| V. Fewer, Finished | Two lists, two actions, undo, refusal, reduce motion, screen-reader action |
| VI. Original Interface | Labels on `tint` behind the row, Delete in `loss`, as the destructive button |
| VII. Accessible, Bilingual | Tap still edits; "Delete" accessibility action; TR/EN |
| VIII. Focused Quality | Pure decision tested; no new dependency |

**Result**: PASS.

## Project Structure

```text
src/shared/swipe.ts, swipe.test.ts         # threshold, outcome, horizontal test
src/shared/components/SwipeRow.tsx          # PanResponder + Animated row
src/shared/components/UndoSnackbar.tsx      # onUndo optional: a plain notice
src/features/goals/components/GoalBlock.tsx           # Delete accessibility action
src/features/ledger/components/TransactionRow.tsx     # Delete accessibility action
src/features/ledger/components/text.ts      # refusalText shared with the sheet
src/screens/GoalsScreen.tsx, AssetDetailScreen.tsx
```
