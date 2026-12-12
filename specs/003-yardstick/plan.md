# Implementation Plan: Your Yardstick

**Branch**: `003-yardstick` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/003-yardstick/spec.md`

## Summary

The user picks the unit their savings are measured in (₺, $, €, gram gold) on a switch
under the Overview total; every figure in the app follows and the choice is kept. Today's
values divide by the unit's midpoint price today. Cost and gain convert each transaction
at the unit's price on its date: ECB reference rates for dollar and euro (one bulk
request, the same for every user), the app's own daily record, and for gram gold before
install a labelled monthly approximation (world gold price × dollar rate). The 002 fold
is generalised to yardstick amounts; history is cached raw in SQLite and works offline.
No new dependency.

## Technical Context

**Language/Version**: TypeScript 6 (strict), React 19.2, React Native 0.85 (Hermes)

**Primary Dependencies**: unchanged from 002 (Expo SDK 56, React Navigation 7, Zustand,
expo-sqlite). No new package.

**Storage**: on-device SQLite; migration 3 adds `settings`, `history_cache`,
`daily_records` (data-model.md)

**Testing**: Jest for contracts/yardstick.md (parsing, rates, fold, contrast); emulator
walkthrough (quickstart.md)

**Target Platform**: Android 10+ (API 29), per-ABI release APKs

**Project Type**: mobile app

**Performance Goals**: unit switch under 0.5 s with 500 transactions (SC-001); offline
cold start in the chosen unit under 1 s (SC-004); history download under 10 s (SC-005)

**Constraints**: offline-capable; exact math; network only through `http.ts` and the
source registry; requests carry no user data (FR-012); APK growth under 1 MB

**Scale/Scope**: two new history sources (266 KB together), three tables, one new
setting, changes to three screens and the sources list

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | How this plan complies |
|---|---|
| I. Private by Design | Two new public sources, added to the source registry and reached only through `http.ts`; both requests are fixed URLs, identical for every user, and name no date or asset of the user (R1, FR-012). No dependency added |
| II. Honest Numbers | Every rate has a source: ECB (Frankfurter), the app's own record (named source), or the monthly approximation labelled ≈ with its inputs (R2, R3); missing rates read "not available", never guessed; history validated before it replaces the cache (R6); PATCH amendment for derived values (R10) |
| III. Your Yardstick | This feature: all values follow the unit (FR-003); returns from what was paid at purchase-date prices (R7); no screen falls back silently; transaction rows keep lira as the record and add the unit (clarified) |
| IV. Goals | Not in scope |
| V. Fewer, Finished | Loading, offline, missing, approximate and before-data states specified; no extra units (pound and coins are not yardsticks) |
| VI. Original Interface | DESIGN.md §5 yardstick switch and contrast line; tokens only; "≈" and words, no decorative marks |
| VII. Accessible, Bilingual | TR/EN strings; switch of four 48 dp targets; units and "approximately" spoken; contrast directions with glyphs and words |
| VIII. Focused Quality | Unit tests for 21 contract cases; lira path proven equal to 002 (case 18); strict TS; no dead code |

**Result**: PASS (before and after Phase 1 design). The Principle II wording change is a
PATCH amendment the owner approved on 2026-12-11 (R10).

## Project Structure

### Documentation (this feature)

```text
specs/003-yardstick/
├── spec.md
├── plan.md                 # this file
├── research.md             # R1–R10
├── data-model.md           # settings, history_cache, daily_records; derived rates
├── contracts/yardstick.md  # pure functions and their 21 test cases
├── quickstart.md           # 15 emulator checks
└── tasks.md                # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── features/
│   ├── prices/
│   │   ├── http.ts                 # + optional timeout per call (20 s for history)
│   │   ├── sources/history/        # frankfurter.ts, goldMonthly.ts, index.ts (HISTORY_SOURCES), fixtures, tests
│   │   └── store.ts                # after a refresh: write daily records (R5)
│   ├── ledger/
│   │   ├── ledger.ts               # fold generalised to foldIn with an amount function (R7)
│   │   └── format.ts               # + unit-aware money formatting (R9)
│   └── yardstick/
│       ├── units.ts                # Yardstick catalog
│       ├── rates.ts                # buildHistory, rateOn, todayRate (R3, R4)
│       ├── convert.ts              # yardstickHolding, yardstickSummary, transaction totals
│       ├── contrast.ts             # R8
│       ├── yardstick.test.ts       # contract cases
│       ├── repository.ts           # settings, history_cache, daily_records
│       ├── store.ts                # chosen unit, history load and refresh, derived hooks
│       └── components/             # YardstickSwitch, ContrastLine, ApproxSheet, Figure helpers
├── screens/                        # Overview, AssetDetail, Transactions, Settings use the unit
└── shared/db/index.ts              # migration 3
.specify/memory/constitution.md     # 1.1.2 (R10)
```

**Structure Decision**: a new `yardstick` feature folder beside `prices` and `ledger`.
History adapters live under `prices/sources/` because the constitution keeps every
contacted source in one registry. Screens read yardstick-aware hooks instead of the lira
ones; in lira those hooks return the 002 figures unchanged.

## Complexity Tracking

No constitution violations to justify.
