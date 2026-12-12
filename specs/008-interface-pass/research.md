# Research: Interface Pass

## R1. Typeface

- **Decision**: Archivo 400/500/700 (`@expo-google-fonts/archivo`), bundled through the
  `expo-font` config plugin as Geist is today. It replaces Geist.
- **Rationale**: a grotesque with some width and character, not a default. OFL. Checked
  with fontTools: it has ₺ (U+20BA), the `tnum` feature and every Turkish letter
  (ğ Ğ ı İ ş Ş ç Ç ö Ö ü Ü). Three files about 120 KB each: about 85 KB more than Geist.
- **Alternatives**: the npm builds of Funnel Display/Sans, Hanken Grotesk, Instrument
  Sans, Figtree and Sora have no ₺ glyph (a browser hid this with a fallback font).
  Schibsted Grotesk has wide tabular digits. Inter Tight, Manrope and Space Grotesk are
  all common machine-made defaults.

## R2. Treemap layout

- **Decision**: the squarified algorithm (Bruls, Huizing, van Wijk 2000), written as a
  pure function over plain numbers. Weights are the holdings' values in the current
  yardstick, converted from `Fraction` to `number` only for layout (exact values still
  drive every figure). Items are sorted by weight, largest first. The map's outer
  rectangle comes from `onLayout`.
- **Grouping**: with more than four priced holdings, those under 5% of the total join
  one "Diğer" item. If grouping would leave only one item, nothing is grouped.
  Holdings with no value (no price) are not drawn; they are named in the Diğer strip
  ("fiyat yok"), so nothing is hidden. With no priced holding at all, Overview falls
  back to the plain holding list.
- **Diğer**: shown as a full-width 48dp strip under the map, not as a tile, because a
  tiny tile cannot carry its own label. Tapping it opens a sheet with the grouped
  holdings as rows.
- **Alternatives**: slice-and-dice (long thin tiles); a donut chart (shares are hard to
  compare, and a label needs a legend).

## R3. Floating navigation bar

- **Decision**: a custom `tabBar` positioned absolutely, so screens extend under it. The
  ground is `bg` with alpha 0xE6 (90%) plus a 1px `line` outline. There is no blur:
  `expo-blur` is a new package and blur on Android is costly. The bar's height plus its
  margin and the system inset is published through a React context. `Screen` adds it
  to its bottom padding, so the last row is never covered (Guardrail 6).
- **Label reveal**: the selected tab is a `tint` pill with glyph and label. The others
  show glyphs only. The pill's width changes through `LayoutAnimation` (`standard`),
  which is skipped when reduce motion is on.
- **Add button**: a 44dp lemon circle at the bar's right end. Its action follows the
  tab: on Goals it adds a goal ("Hedef ekle"), elsewhere it adds a transaction ("İşlem
  ekle"). The transaction sheet moves from Overview to the tab container, so the button
  works from every tab. A tiny store passes the "add goal" request to the Goals screen.
- **Stack screens** (asset page, lists) have no bar. Their add action is a lemon pill in
  the same corner (`AddButton`), which replaces `Fab`.

## R4. Motion in this pass

- **Decision**: press feedback (scale 0.97, `quick`) on tiles and chips, the sheet as
  before, and the tab pill. Tile resizing and the digit roll are left out of this pass.
  Tiles take their new size at once, the same as reduce motion. Animating left, top,
  width and height would break the "transform and opacity only" rule.

## R5. Dates for the sheet chips

- **Decision**: the existing `toIsoDate` and a new `dayBefore` in the device's local calendar
  (`Date` local getters), as `DateField` already uses. A pure helper is tested across
  month and year ends.
