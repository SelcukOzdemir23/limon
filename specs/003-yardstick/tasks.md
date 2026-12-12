---
description: "Task list for 003-yardstick"
---

# Tasks: Your Yardstick

**Input**: Design documents from `/specs/003-yardstick/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/yardstick.md,
quickstart.md

**Tests**: Constitution Principle VIII requires unit tests for unit conversion and
returns (contracts/yardstick.md cases 1–21). No UI test suites; UI is checked on the
emulator (quickstart.md).

**Organization**: Grouped by user story (spec.md). US1 and US2 are both P1; US2 builds
on US1's switch and converted values. US4 (history storage) is foundational plumbing for
US2, so its data layer sits in Phase 2 and its visible parts in Phase 6.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1–US4 from spec.md

---

## Phase 1: Setup

- [X] T001 Constitution PATCH 1.1.2: add the derived-value sentence of research R10 to Principle II and update the Sync Impact Report and version line in `.specify/memory/constitution.md`
- [X] T002 Migration 3 with `settings`, `history_cache` and `daily_records` exactly as data-model.md (`Setting.key`, `HistoryCache.source`, `HistoryCache.body`, `HistoryCache.fetchedAt`, `HistoryCache.first`, `HistoryCache.last`, `DailyRecord.date`, `DailyRecord.asset`, `DailyRecord.bidPlusAsk` > 0, `DailyRecord.source`) appended in `src/shared/db/index.ts`

---

## Phase 2: Foundational (blocks every story)

- [X] T003 [P] Yardstick catalog (data-model.md `Yardstick.id`, `Yardstick.asset`, `Yardstick.decimals`, `Yardstick.labelKey`) in `src/features/yardstick/units.ts`
- [X] T004 [P] History adapters `parseFrankfurter` and `parseGoldMonthly` (contract cases 1–4; numbers via `parseDot` from `src/shared/money/minor4.ts`, months before 2005 dropped) with small fixtures in `src/features/prices/sources/history/frankfurter.ts`, `goldMonthly.ts`, `__fixtures__/`
- [X] T005 `HISTORY_SOURCES` registry (id, name, website, fixed URL of research R1/R2, parse, freshness 12 h / 24 h, acceptance window of research R6) in `src/features/prices/sources/history/index.ts`
- [X] T006 Optional per-call timeout in `fetchText` (default 8 s, history 20 s) in `src/features/prices/http.ts`
- [X] T007 `buildHistory`, `rateOn` and `todayRate` per research R3–R4 and contract cases 5–12 (`Rate.rate`, `Rate.kind`, `Rate.basis` of data-model.md) in `src/features/yardstick/rates.ts`
- [X] T008 Generalise the fold: `foldIn(asset, txs, amountOf)` returning position plus weakest kind and first missing reason (research R7); keep `fold` as the lira case so `applyChange` and 002 behaviour are unchanged, in `src/features/ledger/ledger.ts`
- [X] T009 `yardstickHolding`, `yardstickSummary` and per-transaction totals (data-model.md Yardstick holding and Yardstick summary fields; own-asset value of research R4; left-out holdings of R7) in `src/features/yardstick/convert.ts`
- [X] T010 [P] `contrast` per research R8 and contract cases 19–21 in `src/features/yardstick/contrast.ts`
- [X] T011 Unit tests for contract cases 1–21 in `src/features/yardstick/yardstick.test.ts` and `src/features/prices/sources/history/history.test.ts`
- [X] T012 Repository: read/write the `yardstick` setting (unknown value reads `TRY`), read/replace a history cache row, upsert daily records, read all daily records, in `src/features/yardstick/repository.ts`
- [X] T013 Whenever accepted quotes change, upsert daily records for USD, EUR and GOLD_GRAM with the local date of the fetch (research R5), wired in `src/App.tsx` (the price store stays unaware of the yardstick)
- [X] T014 [P] Unit-aware money formatting (`₺`, `$`, `€` currency style; grams with "gr"/"g"; 2 decimals; "≈" prefix with spoken "approximately"; "not available yet"/"not available" words) per research R9 in `src/features/ledger/format.ts`
- [X] T015 [P] i18n keys (TR/EN): unit names and symbols, approximate, not available (yet) with reasons, history loading, explanation sheet, contrast sentence, history source names and ranges, in `src/shared/i18n/en.ts` and `src/shared/i18n/tr.ts`

**Checkpoint**: `npm test` covers the yardstick contract; rates and conversions work without UI.

---

## Phase 3: User Story 1 - See my savings in my unit (P1) 🎯 MVP

**Goal**: the switch changes today's values everywhere and is remembered.

**Independent Test**: quickstart rows 1, 2 (values part), 5, 8, 13.

- [X] T016 [US1] Yardstick store: chosen unit loaded at start (splash waits as for prices and ledger), `choose(unit)` persists then updates, hooks `useYardstickHoldings`, `useYardstickSummary`, `useTransactionTotal` that return 002 figures unchanged in lira, in `src/features/yardstick/store.ts` and `src/App.tsx`
- [X] T017 [P] [US1] `YardstickSwitch` on `SegmentedControl` (four 48 dp segments, one row at large text, selected unit spoken) in `src/features/yardstick/components/YardstickSwitch.tsx`
- [X] T018 [US1] Overview: switch under the total; total, holding rows and the source stamp use the unit and its price's source and age; "no dollar price yet" state (spec edge case) in `src/screens/OverviewScreen.tsx`, `src/features/ledger/components/PortfolioFigure.tsx`, `HoldingRow.tsx`

**Checkpoint**: switching shows today's values in every unit on Overview; restart keeps it.

---

## Phase 4: User Story 2 - An honest gain in my unit (P1)

**Goal**: cost, gain, realised gain and transaction totals at purchase-date prices, with ≈ and "not available".

**Independent Test**: quickstart rows 3, 4, 6, 10, 11.

- [X] T019 [US2] Overview cost and gain in the unit with ≈, left-out holdings named and "not available yet" states in `src/features/ledger/components/PortfolioFigure.tsx`, `HoldingRow.tsx`, `GainText.tsx`
- [X] T020 [P] [US2] `ApproxSheet`: months and days used with their sources (data-model.md Yardstick holding `bases`), opened from any ≈ figure, in `src/features/yardstick/components/ApproxSheet.tsx`
- [X] T021 [US2] Asset detail: value, cost, average cost, gain, realised gain in the unit; transaction rows keep lira and show the unit total of their date under it (FR-004) in `src/screens/AssetDetailScreen.tsx` and `src/features/ledger/components/TransactionRow.tsx`
- [X] T022 [US2] All transactions: unit total under each row's lira total in `src/screens/TransactionsScreen.tsx`

**Checkpoint**: hand calculation matches on the emulator (quickstart row 3).

---

## Phase 5: User Story 3 - When lira and my unit disagree (P2)

**Independent Test**: quickstart row 7.

- [X] T023 [US3] `ContrastLine` (both percents, direction words, glyphs, gain/loss colors, one sentence) under the change line, shown only when `contrast` returns a value, in `src/features/yardstick/components/ContrastLine.tsx` and `src/features/ledger/components/PortfolioFigure.tsx`

---

## Phase 6: User Story 4 - Historical prices on the phone (P2)

**Independent Test**: quickstart rows 2 (loading), 9, 10, 12.

- [X] T024 [US4] History refresh in the yardstick store: when the unit is not lira, after the price refresh (auto and pull-to-refresh), fetch each stale history source through `fetchText`, accept per research R6, save, keep the last error in memory; never block today's values; expose `loadingHistory`, in `src/features/yardstick/store.ts`
- [X] T025 [US4] "Loading history" note on Overview while `loadingHistory` and cost is missing for that reason, in `src/features/ledger/components/PortfolioFigure.tsx`
- [X] T026 [US4] Settings sources list: history sources with covered range (`HistoryCache.first`–`HistoryCache.last`) and last update in `src/screens/SettingsScreen.tsx` and the 001 sources sheet in `src/features/prices/components/`

---

## Phase 7: Polish & Cross-Cutting

- [X] T027 Performance check with the 500-transaction test data: unit switch (SC-001) and offline cold start in a non-lira unit (SC-004), in `src/features/yardstick/store.ts`
- [X] T028 Accessibility pass: switch, ≈ figures, contrast line, sheet with TalkBack, largest font, dark theme, TR/EN (FR-017)
- [X] T029 [P] Update `AGENTS.md` structure (`src/features/yardstick`, history sources), README, `docs/ROADMAP.md` (003 Done) and `docs/DECISIONS.md` (history sources, privacy of bulk requests)
- [X] T030 Run all merge gates and the quickstart walkthrough on the emulator (release APK for rows 9 and 15); record results in `specs/003-yardstick/checklists/device-validation.md`
- [ ] T031 Build the release APK for `arm64-v8a` and send it to the owner's phone with KDE Connect for testing

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → US1 → US2 → US3; US4 (T024–T026) after US1, before US2's emulator check (rows 3–4 need history).
- Inside Phase 2: T003, T004 → T005 → T007; T008 → T009 → T010 → T011; T006, T012, T013, T014, T015 independent.
- T016 before every screen task.

## Parallel Examples

- Phase 2: T003, T004, T006, T014, T015 together; then T007, T008; then T009, T010.
- US2: T020 alongside T019; T021 and T022 after T019.

## Implementation Strategy

MVP is Phases 1–3: today's values in any unit. US2 and US4 make the gain honest and
offline and ship with it in the same branch; US3 adds the signature sentence before the
PR.
