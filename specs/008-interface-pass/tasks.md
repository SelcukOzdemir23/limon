# Tasks: Interface Pass

**Input**: plan.md, research.md, data-model.md, contracts/, quickstart.md

## Phase 1: Setup

- [X] T001 Swap `@expo-google-fonts/geist` for `@expo-google-fonts/archivo` in package.json and the expo-font plugin in app.config.ts (research R1); splash colours to the new `bg`

## Phase 2: Foundational

- [X] T002 New palette, `fonts`, `type`, `radius`, `map`, `motion` in src/shared/theme/tokens.ts, mirroring DESIGN.md front matter (lemon, onLemon; `surface` folded into `bg`)
- [X] T003 [P] Field map per data-model.md `Field.fill`, `Field.text` and contracts/fields.md in src/shared/theme/tokens.ts `fields`; `Asset.color` → `Asset.field` in src/features/prices/assets.ts and every user
- [X] T004 [P] `dayBefore` with tests in src/features/ledger/format.ts, format.test.ts (contracts/treemap.md, Dates)
- [X] T005 Floating translucent tab bar with label reveal and the add button; bar inset context; transaction sheet hosted in the tab container; goal-add request store, in src/navigation/Tabs.tsx, src/navigation/barInset.ts, src/navigation/addRequest.ts
- [X] T006 `Screen` bottom padding from the bar inset in src/shared/components/Screen.tsx; `AddButton` (lemon pill) replaces Fab in src/shared/components/AddButton.tsx
- [X] T007 [P] Yardstick switch: compact, lemon selected segment in src/features/yardstick/components/YardstickSwitch.tsx

## Phase 3: User Story 1 - one-screen transaction sheet (P1)

**Independent test**: quickstart steps 4–6.

- [X] T008 [P] [US1] `Chip` with field fill, ring and check glyph in src/shared/components/Chip.tsx; `check` glyph in Glyph.tsx
- [X] T009 [US1] TransactionSheet: 4×2 asset chips, quantity with unit, Bugün/Dün/Tarih chips, offer row, "Not ekle", fixed footer total above Kaydet in src/features/ledger/components/TransactionSheet.tsx; BottomSheet gains a fixed footer slot
- [X] T010 [P] [US1] TR/EN strings in src/shared/i18n

## Phase 4: User Story 2 - Pay haritası direction (P2)

**Independent test**: quickstart steps 1–3 and 7–11.

- [X] T011 [P] [US2] `squarify`, `groupSmall` with tests per data-model.md `MapItem.weight`, `Tile.compact`, `MapGroups.other` in src/features/overview/treemap.ts, treemap.test.ts (contracts/treemap.md)
- [X] T012 [US2] PayMap (tiles, Diğer strip, empty field) and OtherSheet in src/features/overview/components/
- [X] T013 [US2] Overview: compact header (PortfolioFigure), map filling to the bar, footer line with stamp and links, in src/screens/OverviewScreen.tsx
- [X] T014 [P] [US2] Goal rows stacked on tint, field-colour track, in src/features/goals/components/GoalBlock.tsx and src/screens/GoalsScreen.tsx
- [X] T015 [P] [US2] Asset page: field strip header, 2×2 figures, 48dp rows, lemon add pill in src/screens/AssetDetailScreen.tsx
- [X] T016 [P] [US2] Restyle Prices, Transactions, Settings, Onboarding, Button, SegmentedControl to the new tokens

## Phase 5: Polish

- [X] T017 Gates: npm ci, tsc, lint, jest, prettier
- [X] T018 Release APK on the emulator: quickstart 1–12, results in checklists/device-validation.md
- [ ] T019 arm64 release APK to the owner's phone; push; PR

## Dependencies

T001 → T002 → everything. T003–T007 before the story phases. US1 and US2 touch
different files except i18n.
