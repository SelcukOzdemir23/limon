# Tasks: Real Returns Against Inflation

**Input**: plan.md, research.md, data-model.md, contracts/, quickstart.md

## Phase 1: Setup

- [ ] T001 `scripts/update-cpi.py` and the bundled index `src/features/inflation/cpi.json` (research R1–R3)

## Phase 2: Foundational

- [ ] T002 `readIndex` and `factor` per data-model.md `PriceIndex.old.months`, `PriceIndex.new.months`, `PriceIndex.link`, in src/features/inflation/priceIndex.ts
- [ ] T003 `realHolding` and `realTotal` per data-model.md `RealReturn.cost`, `RealReturn.from`, `RealReturn.beyond`, in src/features/inflation/real.ts
- [ ] T004 Tests for contracts/real-return.md cases 1–11, in src/features/inflation/inflation.test.ts
- [ ] T005 Hooks `useRealTotal` and `useRealHolding` (lira only, FR-005), in src/features/inflation/store.ts

## Phase 3: User Story 1 - the line on Overview (P1)

- [ ] T006 [US1] RealLine (glyph, colour, "≈", button) in src/features/inflation/components/RealLine.tsx; a slot under the change in PortfolioFigure; wired in src/screens/OverviewScreen.tsx
- [ ] T007 [P] [US1] TR/EN strings in src/shared/i18n

## Phase 4: User Story 2 - the explanation (P2)

- [ ] T008 [US2] RealSheet (gain, cost in today's lira, period, index, source link, last month, approximate note, "beyond" note) in src/features/inflation/components/RealSheet.tsx
- [ ] T009 [P] [US2] The index in the sources list (FR-009) in src/features/inflation/components/IndexSource.tsx and HistorySources.tsx

## Phase 5: User Story 3 - per asset (P3)

- [ ] T010 [US3] "Enflasyona göre" figure in src/screens/AssetDetailScreen.tsx

## Phase 6: Polish

- [ ] T011 AGENTS.md structure, docs/ROADMAP.md (interface pass Done, real returns Done), DESIGN.md note on the line
- [ ] T012 Gates: tsc, lint, jest, prettier
- [ ] T013 Release APK on the emulator: quickstart steps 1–10, results in checklists/device-validation.md
