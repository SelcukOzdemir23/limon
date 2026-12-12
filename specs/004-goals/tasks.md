---
description: "Task list for 004-goals"
---

# Tasks: Goals in Their Own Unit

**Input**: Design documents from `/specs/004-goals/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/goals.md,
quickstart.md

**Tests**: Constitution Principle VIII requires unit tests for goal progress
(contracts/goals.md cases 1–16). No UI test suites; UI is checked on the emulator
(quickstart.md).

**Organization**: Grouped by user story (spec.md). US1 (P1) is the MVP; US2 and US3 (P2)
refine it on the same screen.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1–US3 from spec.md

---

## Phase 1: Setup

- [X] T001 Migration 4 creating `goals` exactly as data-model.md (`Goal.id`, `Goal.name` 1–60 characters, `Goal.asset` catalog id, `Goal.target` > 0 scaled, `Goal.targetMonth` `YYYY-MM` or null, `Goal.createdAt`), appended in `src/shared/db/index.ts`

## Phase 2: Foundational

- [X] T002 [P] Types `Goal`, `GoalDraft`, `GoalProgress` (data-model.md Goal and Goal progress fields) in `src/features/goals/types.ts`
- [X] T003 `progress(target, held)` and `validateGoal(draft, locale)` per research R2, R5 (name rules of data-model.md `Goal.name`, target rules of `Goal.target`, asset limited to catalog ids per `Goal.asset`) in `src/features/goals/progress.ts`
- [X] T004 [P] i18n keys TR/EN: tab empty state, sheet labels and errors, coin short nouns with one/other forms, left / reached / over captions, target month, spoken sentence, undo message, in `src/shared/i18n/tr.ts` and `src/shared/i18n/en.ts`
- [X] T005 Goal text per research R3 and R7: held / target, caption by state, month text, spoken sentence, in `src/features/goals/text.ts`
- [X] T006 Unit tests for contract cases 1–16 in `src/features/goals/goals.test.ts`
- [X] T007 Repository: read all in creation order, insert, update, delete, restore (data-model.md Goal) in `src/features/goals/repository.ts`
- [X] T008 Store: goals loaded at start (splash waits as for the ledger), add / save / remove with last-deleted undo; `useGoalProgress()` joining goals with ledger positions, in `src/features/goals/store.ts` and `src/App.tsx`

## Phase 3: User Story 1 - A goal counted the way I save (P1) 🎯 MVP

**Goal**: add a goal and see it counted in its own unit from what is held.

**Independent Test**: quickstart rows 1–5 and 10.

- [X] T009 [P] [US1] `GoalBlock` per DESIGN.md (surface, block radius, name title, figure-l held / target, 8 dp asset-color track on tint, one caption; one accessible sentence) in `src/features/goals/components/GoalBlock.tsx`
- [X] T010 [P] [US1] `DateField`: `max` optional, `min` added, in `src/shared/components/DateField.tsx`
- [X] T011 [US1] `GoalSheet` add mode per research R5: name, asset (wrapping segmented control), target, optional month with "Remove date", errors under fields, in `src/features/goals/components/GoalSheet.tsx`
- [X] T012 [US1] Goals screen: headline, empty state with primary action, blocks in creation order, "Hedef ekle" FAB, sheet, in `src/screens/GoalsScreen.tsx`

## Phase 4: User Story 2 - Reaching, passing and falling back (P2)

**Goal**: honest reached and over states that follow sales.

**Independent Test**: quickstart rows 4 and 6.

- [X] T013 [US2] Block states: full track and "reached" / "over by" captions, back to "left" after a sale (no stored history), in `src/features/goals/components/GoalBlock.tsx`

## Phase 5: User Story 3 - Change my mind (P2)

**Goal**: edit and delete goals, kept across restarts.

**Independent Test**: quickstart rows 7–9 and 11.

- [X] T014 [US3] `GoalSheet` edit mode: prefilled fields, Save, delete action; asset change re-validates the target, in `src/features/goals/components/GoalSheet.tsx`
- [X] T015 [US3] Undo for goal deletion per research R4: `UndoSnackbar` moves to shared and takes message and undo action as props; transaction undo keeps its behaviour; Goals screen shows it, in `src/shared/components/UndoSnackbar.tsx`, `src/screens/AssetDetailScreen.tsx` and `src/screens/GoalsScreen.tsx`

## Phase 6: Polish & Cross-Cutting

- [X] T016 Accessibility pass: blocks read as one sentence, sheet fields labelled, largest font, dark theme, TR/EN plurals (FR-011)
- [X] T017 [P] Update `AGENTS.md` structure (`src/features/goals`), README, `docs/ROADMAP.md` (004 Done)
- [X] T018 Run all merge gates and the quickstart walkthrough on the emulator (release APK for rows 11 and 13); record results in `specs/004-goals/checklists/device-validation.md`
- [ ] T019 Build the release APK for `arm64-v8a` and send it to the owner's phone with KDE Connect for testing

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → US1 → US2 → US3 → Polish.
- Inside Phase 2: T002 → T003 → T005 → T006; T004 before T005; T007 → T008.
- T008 before every screen task; T011 before T014.

## Parallel Examples

- Phase 2: T002 and T004 together; T007 alongside T003.
- US1: T009 and T010 together, then T011, then T012.

## Implementation Strategy

MVP is Phases 1–3: goals that count what is held. US2 and US3 ship in the same branch
before the PR.
