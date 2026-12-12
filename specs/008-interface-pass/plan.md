# Implementation Plan: Interface Pass

**Branch**: `008-interface-pass` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

## Summary

The app moves to the "Pay haritası" direction in DESIGN.md. Overview becomes a compact
header over a squarified treemap of the holdings. The layout is a pure, tested module
(`treemap.ts`). The tab bar becomes a floating, translucent pill whose selected tab
shows its label, with the lemon add button at its right end. Goals become stacked rows.
The asset page gets a field-coloured header strip. The transaction sheet becomes one
screen: asset chips, unit in the quantity field, Bugün/Dün chips, an offer row, a
collapsed note, and a footer with the total above Kaydet. Tokens change to the new
palette and Archivo replaces Geist. No data, storage or network change.

## Technical Context

**Language/Version**: TypeScript 6 (strict), React Native 0.85, Expo SDK 56

**Primary Dependencies**: `@expo-google-fonts/archivo` replaces
`@expo-google-fonts/geist` (research R1). react-native-svg (already present) draws the
glyphs. No gesture or animation package.

**Storage**: none changes

**Testing**: Jest for `treemap.ts` and `format.ts` dates (contracts/); emulator walkthrough
(quickstart.md)

**Constraints**: tokens only (DESIGN.md front matter ⇄ `tokens.ts`); contrast table
holds; reduce motion respected; APK growth < 120 KB (SC-004); bundled fonts only

**Scale**: 6 screens, the sheet, the tab bar, 8 assets

## Constitution Check

| Principle | How this plan complies |
|---|---|
| I. Private by Design | No network or data change; fonts are bundled, not fetched |
| II. Honest Numbers | The map draws the values the yardstick already computes; shares are rounded only for display; unpriced holdings are listed, never drawn as zero |
| III. Own the Data | Unchanged |
| IV. Goals in Their Own Unit | Goal rows still show the goal's own unit |
| V. Fewer, Finished | Every screen restyled with empty, offline, large-text and dark states |
| VI. Original Interface | DESIGN.md amended first (d439bae); the treemap direction is the app's own |
| VII. Accessible, Bilingual | Tiles and chips are buttons with full sentences; selected states are not colour-only; TR/EN |
| VIII. Focused Quality | Pure layout and date helpers tested; the font swap is the only package change (F-Droid-safe, OFL) |

**Result**: PASS. Post-design re-check: PASS (no new storage, permission or service).

## Project Structure

```text
DESIGN.md                                      # already amended
app.config.ts                                  # Archivo fonts, splash colours
package.json                                   # geist → archivo
src/shared/theme/tokens.ts                     # new palette, fields, type, radius
src/features/prices/assets.ts                  # asset → field (contracts/fields.md)
src/features/ledger/format.ts                  # dayBefore (local calendar)
src/shared/components/
  Screen.tsx                                   # bottom padding for the floating bar
  Glyph.tsx                                    # add, check glyphs
  AddButton.tsx                                # lemon pill (replaces Fab)
  Chip.tsx                                     # field chip with ring + check
  YardstickSwitch (features/yardstick)         # lemon selected segment
src/navigation/Tabs.tsx                        # floating translucent pill + add
src/features/overview/                         # new
  treemap.ts, treemap.test.ts                  # squarify + grouping (contracts/treemap.md)
  components/PayMap.tsx                        # tiles, Diğer strip, empty field
  components/OtherSheet.tsx                    # lists the grouped holdings
  store.ts                                     # "open add sheet" signal from the tab bar
src/screens/OverviewScreen.tsx                 # header + map + footer links
src/screens/AssetDetailScreen.tsx              # header strip, 2×2 figures, 48dp rows
src/features/goals/components/GoalBlock.tsx    # stacked row (renamed GoalRow)
src/features/ledger/components/TransactionSheet.tsx  # one screen (US1)
src/features/ledger/components/PortfolioFigure.tsx   # compact header
src/shared/i18n/{tr,en}.ts                     # new strings
```

## Complexity Tracking

None.
