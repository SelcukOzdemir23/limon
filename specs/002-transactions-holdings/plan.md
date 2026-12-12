# Implementation Plan: Transactions and Holdings

**Branch**: `002-transactions-holdings` | **Date**: 2026-12-11 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/002-transactions-holdings/spec.md`

## Summary

Users record buy and sell transactions (past dates included) for the eight v1 assets;
holdings, average cost, value at today's bid, gain and realised gain are derived from
them on every change and never stored. The Overview becomes the user's portfolio; the
price list moves one step away, beside a new All transactions list. The ledger core is a
set of pure functions on exact integers and fractions (research R2–R4). Navigation moves
from Expo Router to React Navigation to drop about 6.5 MB of unused native code (R1).

## Technical Context

**Language/Version**: TypeScript 6 (strict), React 19.2, React Native 0.85 (Hermes)

**Primary Dependencies**: Expo SDK 56 (prebuild); React Navigation 7 (`native`,
`native-stack`, `bottom-tabs`) replacing `expo-router` and `expo-linking`;
`@react-native-community/datetimepicker` 9.1.0; existing Zustand, expo-sqlite,
react-native-svg, react-native-screens, react-native-safe-area-context

**Storage**: on-device SQLite; migration 2 adds `transactions` (data-model.md)

**Testing**: Jest (jest-expo) for the ledger contract (contracts/ledger.md); emulator
walkthrough (quickstart.md)

**Target Platform**: Android 10+ (API 29), per-ABI release APKs

**Project Type**: mobile app

**Performance Goals**: Overview and asset detail under 1 s with 500 transactions
(SC-004); offline cold start to holdings under 1 s (SC-006)

**Constraints**: offline-capable; exact money math (constitution II); Google-free
dependencies; release APK under 20 MB per ABI after R1 (constitution budget 30 MB)

**Scale/Scope**: one user; hundreds of transactions; 4 new screens or sheets (asset
detail, all transactions, transaction sheet, prices moved to a stack screen)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | How this plan complies |
|---|---|
| I. Private by Design | Transactions and notes stay in local SQLite; no new network use; new dependencies (React Navigation, datetimepicker) are MIT, JavaScript or AOSP-only, Google-free; net APK size goes down (R1, R7) |
| II. Honest Numbers | Holdings derived from transactions only (FR-007); exact BigInt fractions, rounding at display (R2); every value carries its quote's source and age; no-price holdings named and left out of totals, never counted as zero (FR-015); no advice |
| III. Your Yardstick | Lira only in this feature (FR-019); Holding keeps exact fractions so a later yardstick converts without rounding |
| IV. Goals | Not in scope |
| V. Fewer, Finished | Empty, error, offline, stale and undo states specified; realised gain only in detail (clarified); no fees, categories or multiple portfolios |
| VI. Original Interface | Uses DESIGN.md §5 components: overview figure, holding row, transaction sheet, extended FAB, buttons, empty state; tokens only |
| VII. Accessible, Bilingual | TR/EN strings; locale number input and output (R8); gains with glyph and sign and spoken as gain or loss (FR-010); 48 dp targets |
| VIII. Focused Quality | Unit tests for the ledger contract (fold, violations, parsing, formatting); emulator walkthrough; strict TS; no dead code (Expo Router removed, not left beside) |

Technical constraint change: the constitution lists Expo Router in the stack. Replacing
it with React Navigation was approved by the owner (2026-12-11) and is recorded as a
PATCH amendment (1.1.1) in this branch. No principle changes.

**Result**: PASS (before and after Phase 1 design).

## Project Structure

### Documentation (this feature)

```text
specs/002-transactions-holdings/
├── spec.md
├── plan.md              # this file
├── research.md          # R1–R9
├── data-model.md        # Transaction table, Holding, Portfolio summary
├── contracts/ledger.md  # pure ledger functions and their test cases
├── quickstart.md        # 14 emulator checks
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
index.ts                      # registerRootComponent(App) (was expo-router/entry)
src/
├── App.tsx                   # providers, splash, price sync, NavigationContainer
├── navigation/
│   ├── RootStack.tsx         # native stack: Tabs, AssetDetail, Transactions, Prices
│   └── Tabs.tsx              # bottom tabs with the Ledger tab bar (moved from app/(tabs)/_layout)
├── screens/
│   ├── OverviewScreen.tsx    # portfolio figure, holding rows, links, FAB, empty state
│   ├── PricesScreen.tsx      # 001 price list, moved from app/(tabs)/index.tsx
│   ├── AssetDetailScreen.tsx # holding summary, realised gain, transactions
│   ├── TransactionsScreen.tsx# all transactions
│   ├── GoalsScreen.tsx       # moved
│   └── SettingsScreen.tsx    # moved
├── features/
│   ├── prices/               # unchanged (001)
│   └── ledger/
│       ├── fraction.ts       # exact BigInt fractions
│       ├── ledger.ts         # ledgerOrder, fold, applyChange (contract)
│       ├── holdings.ts       # holding, summary
│       ├── input.ts          # parseQuantity, parsePrice
│       ├── format.ts         # formatFraction, gain text
│       ├── ledger.test.ts    # contract cases 1–8
│       ├── repository.ts     # SQLite read/insert/update/delete
│       ├── store.ts          # Zustand: transactions, derived holdings, undo
│       └── components/       # HoldingRow, PortfolioFigure, TransactionRow,
│                             # TransactionSheet, UndoSnackbar, GainText
└── shared/                   # + DateField, NumberField, SegmentedControl, Fab glyphs
app/                          # removed
```

**Structure Decision**: one Expo app as in 001. Screens move from `app/` (file routes)
to `src/screens/` with explicit navigators (R1). Ledger logic sits in its own feature
folder beside `prices`, with all arithmetic in pure, tested modules.

## Complexity Tracking

No constitution violations to justify.
