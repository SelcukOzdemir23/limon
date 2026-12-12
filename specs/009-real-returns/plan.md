# Implementation Plan: Real Returns Against Inflation

**Branch**: `009-real-returns` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

## Summary

The app ships Turkey's monthly consumer price index: Eurostat HICP, two published series
linked at 2025-12. A script refreshes it before each release (research R1, R2).

A pure module (`src/features/inflation/`) does two things:

- It reads the index into exact fractions.
- It scales each transaction's lira amount up to the index's last month, then folds the
  amounts with the existing average-cost fold (002).

The result is the remaining position's cost in today's lira. The real gain is today's
value minus that cost.

In lira, Overview shows one tappable line under the change, which opens an explanation
sheet. The asset page shows one more figure. The index is listed with the history
sources. No network, storage, or package change.

## Technical Context

**Language/Version**: TypeScript 6 (strict), React Native 0.85, Expo SDK 56

**Primary Dependencies**: none new. The index is a bundled JSON file, about 7 KB.

**Storage**: none. The index is read-only and part of the bundle.

**Testing**: Jest tests for reading and linking the index, the factors, and the real
fold (contracts/real-return.md). Emulator walkthrough (quickstart.md).

**Constraints**:
- Exact BigInt fractions; rounding happens only at display time.
- No network request from the app (FR-002, SC-003).
- Tokens only.
- APK growth under 30 KB.

**Scale**: one index of about 262 months; at most hundreds of transactions.

## Constitution Check

| Principle | How this plan complies |
|---|---|
| I. Private by Design | The index ships with the app; the only fetch is a developer script, outside the app |
| II. Honest Numbers | Values are kept as published, linked exactly, and marked "≈"; nothing is shown when a month is missing |
| III. Your Yardstick | Index and period are named in the sheet; shown only in lira, so no unit is mixed |
| IV. Goals | Unchanged |
| V. Fewer, Finished | One line, one sheet, one figure; empty, missing, dark, large text, TR/EN |
| VI. Original Interface | Reuses the existing line, sheet and figure patterns of DESIGN.md |
| VII. Accessible, Bilingual | The line is a button with a full sentence; TR/EN |
| VIII. Focused Quality | The pure module is unit tested; no new dependency (F-Droid-safe) |

**Result**: PASS. Post-design re-check: PASS.

## Project Structure

```text
scripts/update-cpi.py                          # refreshes the bundled index (R2)
src/features/inflation/
  cpi.json                                     # the index as published
  priceIndex.ts                                # read, link, factor (data-model PriceIndex)
  real.ts                                      # real fold per holding, total
  inflation.test.ts
  store.ts                                     # hooks: useRealSummary, useRealHolding
  components/RealLine.tsx                      # Overview line
  components/RealSheet.tsx                     # explanation
  components/IndexSource.tsx                   # entry in the sources list
src/features/ledger/components/PortfolioFigure.tsx   # slot for the line
src/screens/OverviewScreen.tsx, AssetDetailScreen.tsx
src/features/yardstick/components/HistorySources.tsx # lists the index
src/shared/i18n/{tr,en}.ts
AGENTS.md, docs/ROADMAP.md
```
