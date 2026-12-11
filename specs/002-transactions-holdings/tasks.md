---
description: "Task list for 002-transactions-holdings"
---

# Tasks: Transactions and Holdings

**Input**: Design documents from `/specs/002-transactions-holdings/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ledger.md,
quickstart.md

**Tests**: Constitution Principle VIII requires unit tests for the ledger logic
(contracts/ledger.md cases 1–8). No UI test suites; UI is checked on the emulator
(quickstart.md).

**Organization**: Grouped by user story (spec.md). US1 and US2 are both P1 and share the
add flow; US2 adds past dates on top of US1.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1–US5 from spec.md

---

## Phase 1: Setup (navigation change, research R1)

- [X] T001 Remove `expo-router` and `expo-linking`, add `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs` (7.x) and `@react-native-community/datetimepicker` (9.1.0) in `package.json`; drop the `expo-router` plugin and `scheme` from `app.config.ts`
- [X] T002 Change the entry to `registerRootComponent(App)` in `index.ts` and move the root layout (providers, splash until cache loaded, price sync, error boundary, status bar) from `app/_layout.tsx` to `src/App.tsx` with a themed `NavigationContainer`
- [X] T003 Move the Ledger tab bar from `app/(tabs)/_layout.tsx` into `src/navigation/Tabs.tsx` as the `tabBar` of a bottom-tab navigator (Overview, Goals, Settings), keeping labels, pill, 48 dp targets and the 1.5× label cap
- [X] T004 Create `src/navigation/RootStack.tsx`: native stack with Tabs, AssetDetail (`{ asset }`), Transactions, Prices; headers drawn by the app (`headerShown: false`), Android back works
- [X] T005 Move screens: `app/(tabs)/index.tsx` → `src/screens/PricesScreen.tsx` (price list unchanged, with a back affordance), `goals.tsx` → `src/screens/GoalsScreen.tsx`, `settings.tsx` → `src/screens/SettingsScreen.tsx`; delete `app/`; update `tsconfig.json`/`jest.config.js` if they reference it
- [X] T006 Build a release APK for `x86_64` and check that the 001 flows still work (prices, sheet, settings, offline) and the per-ABI size is under 20 MB; record the size in `docs/DECISIONS.md` D8

**Checkpoint**: the app behaves exactly as 001, with React Navigation and a smaller APK.

---

## Phase 2: Foundational (ledger core, blocks every story)

- [X] T007 [P] Add `quantityDecimals` (data-model.md `Asset.quantityDecimals`: 2 for gram and currencies, 0 for coins) to every asset in `src/features/prices/assets.ts`
- [X] T008 [P] Exact fractions (`Fraction` of contracts/ledger.md: add, subtract, multiply, divide, compare, reduce, from Minor4) in `src/features/ledger/fraction.ts`
- [X] T009 Types `Transaction`, `Side`, `Position`, `Violation` per contracts/ledger.md and data-model.md `Transaction.*` in `src/features/ledger/types.ts`
- [X] T010 `ledgerOrder`, `fold` (average cost, realised gain, first violation) and `applyChange` per contracts/ledger.md and research R3–R4 in `src/features/ledger/ledger.ts`
- [X] T011 [P] `holding` and `summary` (data-model.md Holding and Portfolio summary: value at bid, gain, percent, missing prices, stale flag via 001 `freshness`) in `src/features/ledger/holdings.ts`
- [X] T012 [P] `parseQuantity` and `parsePrice` (research R8; errors `empty`, `notNumber`, `tooManyDecimals`, `notPositive`) in `src/features/ledger/input.ts`
- [X] T013 [P] `formatFraction` (half-up rounding at display, locale) and gain text with sign and ▲/▼ glyph plus spoken label (FR-010) in `src/features/ledger/format.ts`
- [X] T014 Unit tests for contracts/ledger.md cases 1–8 in `src/features/ledger/ledger.test.ts`
- [X] T015 Migration 2 with the `transactions` table and index of data-model.md (`Transaction.quantity`, `Transaction.unitPrice` whole kuruş, `Transaction.note` ≤ 200, `Transaction.createdAt`) appended in `src/shared/db/index.ts`
- [X] T016 Repository: read all, insert (returns id), update (keeps `createdAt`), delete, re-insert with id (undo) in `src/features/ledger/repository.ts`
- [X] T017 Zustand ledger store: load at start (splash waits for it, as for prices), memoised holdings per asset and summary from transactions + price store, `save(draft)` and `remove(id)` that run `applyChange` first and write only when valid, last-deleted row for undo, in `src/features/ledger/store.ts`
- [X] T018 [P] i18n keys (TR/EN) for overview figure, holdings, empty state, sheet fields and errors, violations, detail, all transactions, undo, prices link in `src/shared/i18n/en.ts` and `src/shared/i18n/tr.ts`

**Checkpoint**: `npm test` covers the ledger contract; the store saves and derives without UI.

---

## Phase 3: User Story 1 - Record a purchase and see its worth (P1) 🎯 MVP

**Goal**: add a purchase dated today and see quantity, cost, value, gain on Overview.

**Independent Test**: quickstart rows 1–2.

- [X] T019 [P] [US1] Shared inputs on tokens (DESIGN.md §5 transaction sheet): `NumberField` (tint, input radius, 2 dp ink focus outline, error line, locale keyboard) and `SegmentedControl` in `src/shared/components/`
- [X] T020 [P] [US1] `add` and direction glyphs (SVG, 2 dp stroke) in `src/shared/components/Glyph.tsx`, and the extended FAB in `src/shared/components/Fab.tsx`
- [X] T021 [US1] `TransactionSheet`: buy/sell, asset picker, quantity, unit price prefilled from ask (buy) or bid (sell) with its source named, empty without a quote (FR-005), live total (FR-003), note (≤ 200), field errors, one primary Save, in `src/features/ledger/components/TransactionSheet.tsx`
- [X] T022 [P] [US1] `PortfolioFigure` (label, total in `figure-xl`, gain line, source stamp, "leaves out …" note for missing prices, stale mark) in `src/features/ledger/components/PortfolioFigure.tsx`
- [X] T023 [P] [US1] `HoldingRow` (swatch, name, quantity, value, gain with glyph, price age; 56 dp; accessible label) and `GainText` in `src/features/ledger/components/`
- [X] T024 [US1] `OverviewScreen`: figure, holding rows (quantity > 0, catalog order), quiet links "All transactions" and "Today's prices", FAB opening the sheet; empty state with one sentence, primary "Add your first purchase" and the prices link (FR-009, FR-011, FR-014) in `src/screens/OverviewScreen.tsx`

**Checkpoint**: MVP: a saver can record today's purchase and see its worth.

---

## Phase 4: User Story 2 - Purchases from the past (P1)

**Independent Test**: quickstart rows 3–4.

- [X] T025 [US2] `DateField` using the Android date dialog with `maximumDate` today, showing the date in the active locale, in `src/shared/components/DateField.tsx`
- [X] T026 [US2] Add the date to `TransactionSheet` (default today; changing it never changes the price, FR-004/FR-005) and reject a future date on save in `src/features/ledger/components/TransactionSheet.tsx`

---

## Phase 5: User Story 3 - Sell, never more than held (P2)

**Independent Test**: quickstart rows 5–6.

- [X] T027 [US3] Sell mode in `TransactionSheet`: show the quantity held on the chosen date, prefill bid, and show the ledger violation ("On 3 March you held 2") instead of saving, in `src/features/ledger/components/TransactionSheet.tsx`

---

## Phase 6: User Story 4 - Edit and delete with undo (P2)

**Independent Test**: quickstart rows 7–10.

- [X] T028 [P] [US4] `TransactionRow` (date, buy/sell, quantity, unit price, total, note; accessible label) in `src/features/ledger/components/TransactionRow.tsx`
- [X] T029 [P] [US4] `UndoSnackbar` (6 s, Undo action, ends on leaving the screen) in `src/features/ledger/components/UndoSnackbar.tsx`
- [X] T030 [US4] `AssetDetailScreen`: holding summary (quantity, cost, average cost, value, gain), realised gain (FR-012b), transactions newest first; tap a row to edit in the sheet; delete with refusal message on violation and undo, in `src/screens/AssetDetailScreen.tsx`
- [X] T031 [US4] Edit mode in `TransactionSheet` (prefilled from the row, keeps `createdAt`, Delete action) in `src/features/ledger/components/TransactionSheet.tsx`
- [X] T032 [US4] `TransactionsScreen`: every transaction newest first with asset name; tap opens the asset's detail (where rows are edited), including sold-out assets (FR-012a) in `src/screens/TransactionsScreen.tsx`

---

## Phase 7: User Story 5 - Today's prices one step away (P3)

**Independent Test**: quickstart row 11.

- [X] T033 [US5] Wire the Overview "Today's prices" link to the Prices stack screen and check pull-to-refresh, sheet and back behaviour in `src/screens/PricesScreen.tsx`

---

## Phase 8: Polish & Cross-Cutting

- [X] T034 Performance check with 500 generated transactions (rows written into the database from the host, no seed code in the app) for SC-004 and the offline cold start for SC-006, in `src/features/ledger/store.ts`
- [X] T035 Accessibility pass on every new screen and the sheet: TalkBack labels (gains spoken as gain or loss), largest font, AA contrast, 48 dp targets (FR-018)
- [X] T036 [P] Update `AGENTS.md` structure (no `app/`, `src/screens`, `src/navigation`, `src/features/ledger`), README feature list, and `docs/ROADMAP.md` status
- [X] T037 Run all merge gates and the quickstart walkthrough on the emulator (release APK for rows 12 and 14); record results in `specs/002-transactions-holdings/checklists/device-validation.md`

---

## Dependencies & Execution Order

- Phase 1 (navigation) → Phase 2 (ledger core) → US1 → US2 → US3 → US4 → US5 → Polish.
- US2–US5 each depend on US1's sheet and Overview; US3 and US4 do not depend on each
  other's UI but share `TransactionSheet.tsx`, so they run in order.
- Inside Phase 2: T008 → T009 → T010 → T014; T011–T013 after T009; T015 → T016 → T017.

## Parallel Examples

- Phase 2: T007, T008, T012, T013, T018 together.
- US1: T019, T020, T022, T023 together, then T021, then T024.
- US4: T028 and T029 together, then T030–T032.

## Implementation Strategy

MVP is Phases 1–3: the app shell on React Navigation, the ledger core, and recording a
purchase with its value on Overview. US2 makes it usable for existing savers and should
ship with it; US3–US5 follow in the same branch before the PR.
