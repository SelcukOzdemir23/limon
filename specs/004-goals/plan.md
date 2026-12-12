# Implementation Plan: Goals in Their Own Unit

**Branch**: `004-goals` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/004-goals/spec.md`

## Summary

The Goals tab lists savings goals, each a name, one catalog asset and a target quantity
in that asset's unit, with an optional target month. Progress is the quantity of the
asset held today, read from the ledger's folded positions, so it follows every
transaction, needs no prices and is never converted by the yardstick. Goals live in one
new SQLite table; add, edit and delete (with undo) happen in a bottom sheet like the
transaction sheet. No new dependency.

## Technical Context

**Language/Version**: TypeScript 6 (strict), React 19.2, React Native 0.85 (Hermes)

**Primary Dependencies**: unchanged from 003 (Expo SDK 56, React Navigation 7, Zustand,
expo-sqlite, community datetimepicker). No new package.

**Storage**: on-device SQLite; migration 4 adds `goals` (data-model.md)

**Testing**: Jest for contracts/goals.md (progress, validation, text); emulator
walkthrough (quickstart.md)

**Target Platform**: Android 10+ (API 29), per-ABI release APKs

**Project Type**: mobile app

**Performance Goals**: Goals tab under 0.5 s with 20 goals and 500 transactions (SC-004)

**Constraints**: offline, no prices needed; exact scaled-integer quantities; tokens only
for style; APK growth negligible

**Scale/Scope**: one table, one store, one screen, one sheet, ~16 test cases

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | How this plan complies |
|---|---|
| I. Private by Design | Goals stay in on-device SQLite; no network use at all |
| II. Honest Numbers | Progress is the exact held quantity from the ledger, never estimated or stored (R2) |
| III. Your Yardstick | Goals are deliberately outside the yardstick: their unit is their own (Principle IV), stated in FR-004 |
| IV. Goals in Their Own Unit | This feature: target and progress in the asset's own unit, never converted (FR-004); no lira goals since lira is not held (FR-014) |
| V. Fewer, Finished | Empty, short, reached, over, zero-held and sold-down states; offline; TR/EN; no charts, reminders or reordering |
| VI. Original Interface | DESIGN.md goal block (surface, block radius, figure-l, asset-color track, one caption); tokens only |
| VII. Accessible, Bilingual | TR/EN with one/other plural forms for coins in English; block read as one sentence; 48 dp targets; large text |
| VIII. Focused Quality | Unit tests for 16 contract cases; strict TS; snackbar generalised rather than copied |

**Result**: PASS (before and after Phase 1 design).

## Project Structure

### Documentation (this feature)

```text
specs/004-goals/
├── spec.md
├── plan.md               # this file
├── research.md           # R1–R7
├── data-model.md         # goals table; derived progress
├── contracts/goals.md    # pure functions and their 16 test cases
├── quickstart.md         # 13 emulator checks
└── tasks.md              # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── features/
│   ├── goals/
│   │   ├── types.ts              # Goal, GoalProgress
│   │   ├── progress.ts           # progress(), validateGoal()
│   │   ├── text.ts               # held / target, left / reached / over, month, spoken sentence
│   │   ├── goals.test.ts         # contract cases 1–16
│   │   ├── repository.ts         # read, insert, update, delete, restore
│   │   ├── store.ts              # goals in memory, add/save/remove/undo; useGoalProgress
│   │   └── components/           # GoalBlock, GoalSheet
│   └── (ledger UndoSnackbar moves to shared/components, taking message and undo as props)
├── screens/GoalsScreen.tsx       # empty state, blocks, FAB, sheet, snackbar
├── shared/components/DateField.tsx          # max optional, min added
├── shared/db/index.ts            # migration 4
└── shared/i18n/{tr,en}.ts        # goal.* keys
```

**Structure Decision**: a new `goals` feature folder beside `ledger` and `yardstick`. It
reads ledger positions and never writes to the ledger.

## Complexity Tracking

No constitution violations to justify.
