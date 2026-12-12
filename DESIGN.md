---
version: 2.0.0
direction: "Pay haritası" — your savings, drawn to scale
description: >
  The overview is a map of the savings: every holding is a field of its own colour, sized
  by its value. Colour is data, never decoration. Everything else is plain white and ink,
  set tight, so the screen is spent on the answer rather than on chrome.
colors:
  light:
    bg: "#FFFFFF"
    tint: "#F1F1EC"      # ground for inputs, chips, tracks, goal rows
    ink: "#151515"
    ink-dim: "#5E5E58"
    line: "#E4E4DE"
    gain: "#17723F"
    loss: "#B42318"
    lemon: "#F2D53C"     # the add action and the selected yardstick
    on-lemon: "#151515"
    scrim: "#15151599"
  dark:
    bg: "#0F0F0E"
    tint: "#1F1F1D"
    ink: "#F2F2EE"
    ink-dim: "#A6A6A0"
    line: "#2A2A27"
    gain: "#4DC48B"
    loss: "#FF8070"
    lemon: "#E8CB34"
    on-lemon: "#151515"
    scrim: "#000000B3"
  fields:                # soft fills; `text` is also the field's mark colour
    light:
      gold-gram: { fill: "#F6D98A", text: "#4A3505" }
      gold-coin: { fill: "#FBEDC4", text: "#4A3505" }   # quarter, half, full, Republic
      usd:       { fill: "#CDEBD9", text: "#0E4A30" }
      eur:       { fill: "#D9E3FB", text: "#1A3A8F" }
      gbp:       { fill: "#F2DCE8", text: "#6A2251" }
      other:     { fill: "#ECECE6", text: "#45453F" }
    dark:
      gold-gram: { fill: "#4E3D12", text: "#F7DC8F" }
      gold-coin: { fill: "#3B3322", text: "#F4E2B0" }
      usd:       { fill: "#173D2B", text: "#A9DFC0" }
      eur:       { fill: "#1D2D57", text: "#C0D0F8" }
      gbp:       { fill: "#401F34", text: "#EDC6DC" }
      other:     { fill: "#2A2A27", text: "#D2D2CB" }
typography:
  family: Nunito (SIL OFL 1.1), static instances
  files:
    - Nunito-Regular     # wght 400
    - Nunito-SemiBold    # wght 600, the "Medium" role below
    - Nunito-ExtraBold   # wght 800, the "Bold" role below
  scale:
    figure-xl: { weight: Bold, size: 38, lineHeight: 1.1, letterSpacing: -0.02, tabular: true }
    figure-l:  { weight: Bold, size: 24, lineHeight: 1.15, letterSpacing: -0.01, tabular: true }
    figure-m:  { weight: Bold, size: 17, lineHeight: 1.25, tabular: true }
    headline:  { weight: Bold, size: 26, lineHeight: 1.2, letterSpacing: -0.01 }
    title:     { weight: Medium, size: 16, lineHeight: 1.3 }
    body:      { weight: Regular, size: 16, lineHeight: 1.45 }
    label:     { weight: Medium, size: 14, lineHeight: 1.3 }
    caption:   { weight: Regular, size: 13, lineHeight: 1.35 }
spacing: [0, 4, 8, 12, 16, 20, 24, 32, 40, 56]
radius:
  input: 14
  tile: 20      # pay haritası tiles, every corner
  row: 20       # goal rows, the asset page strip
  sheet: 28     # top corners of bottom sheets only
  full: 999     # buttons, chips, segmented control, tracks
map:
  gap: 8          # bg-coloured gap between tiles
  minShare: 0.05  # holdings under 5% join one "Diğer" strip when there are more than 4
  minSide: 56     # a tile narrower or shorter than this shows its share only
touchTarget: 48
motion:
  quick: 120ms
  standard: 250ms
  figure: 400ms
  easing: emphasized-decelerate   # cubic-bezier(0.05, 0.7, 0.1, 1.0)
---

# DESIGN.md

This file defines how the app looks and speaks. It sits under the constitution
(`.specify/memory/constitution.md`, Principles VI and VII). The front matter holds the
tokens; `src/shared/theme/` is their TypeScript mirror and must not drift from it.

The product name is not part of the visual language. Nothing here (colour, glyph, copy)
may depend on it, so the name can change without a redesign.

## 1. The idea

The question the app answers is "what are my savings made of, and how much are they
worth?" The overview answers it with one picture: a map of the savings, every holding a
field sized by its value. Big field, big share. You see it before you read it.

Four rules carry the whole system:

1. **Colour is data.** A field's colour says which asset it is; its area says how much.
   Nothing else on screen is coloured, except gain and loss and the one lemon action.
2. **The screen is spent on the answer.** No hero bands, no decorative cards, no empty
   headers. The map takes all the height between the total and the navigation bar. Lists
   are tight, single rows. Goals are stacked, one per row, full width.
3. **The yardstick is always visible.** A figure is never shown without its unit, and the
   unit is the one the user chose. The map itself is drawn in that unit.
4. **One large figure per screen.** Everything else supports it.

Structure follows Material 3 (navigation bar, bottom sheets, segmented buttons), restyled
with these tokens so it never looks like an unstyled library.

## 2. Color

- **Neutrals carry the UI:** `bg`, `tint`, `ink`, `ink-dim`, `line`.
  - Primary buttons are filled with `ink` and labelled in `bg`.
  - `tint` is the ground for inputs, chips, segmented controls, tracks and goal rows.
- **Fields** are the asset colours, soft so the map is calm rather than loud. They fill
  map tiles and asset chips. Each field has a text colour, its own deep shade, used for
  text on the field and as the field's mark colour: goal tracks and the swatch before an
  asset's name. All gold coins share `gold-coin`; gram gold has its own deeper
  `gold-gram`, so the two never blur together. Dark theme has its own set: deep fills
  with light text.
- **Lemon** marks two things only: the add button and the selected yardstick segment.
  Text on lemon is `on-lemon`.
- **Gain and loss** colour only change figures, their glyphs and the one destructive
  action (Delete). Never a row, never a background. Direction is always also shown by the
  glyph (▲ ▼ drawn in-project) and a sign.
- **Stale prices** get no colour of their own: `ink-dim`, a hollow dot and words.
- **Dark theme** is a near-black ground with deep, quiet fields.
- The theme follows the system setting.

### Verified contrast (WCAG 2.1)

| Pair | Light | Dark |
|---|---|---|
| ink / bg | 18.3 | 17.1 |
| ink-dim / bg | 6.5 | 7.8 |
| ink-dim / tint | 5.8 | 6.7 |
| gain / bg | 6.0 | 8.8 |
| loss / bg | 6.6 | 7.8 |
| bg / ink (primary button) | 18.3 | 17.1 |
| on-lemon / lemon | 12.5 | 11.3 |
| text / gold-gram fill | 8.4 | 7.8 |
| text / gold-coin fill | 10.0 | 9.7 |
| text / usd fill | 8.1 | 8.1 |
| text / eur fill | 8.0 | 8.7 |
| text / gbp fill | 8.3 | 9.4 |
| text / other fill | 8.1 | 9.5 |
| field marks / bg (lowest) | 9.7 | 12.4 |

Every text pair must stay at or above 4.5:1, every mark at or above 3:1. A map tile is
always labelled inside or read aloud as a sentence, so its edge against `bg` carries no
meaning on its own. Re-check whenever a colour changes.

## 3. Typography

**Nunito is the only family**, bundled as three static instances (React Native on
Android cannot set variable-font axes). Its rounded terminals match the rounded shapes:
soft, open and plain. Its digits are tabular by default, and it covers Turkish and the
lira sign.

- Every figure uses tabular digits (`tnum`), so numbers don't jump when prices update.
- Figures are formatted for the active locale: `12.480,50 ₺` in Turkish, `₺12,480.50` in
  English. Grams show up to two decimals; coin counts show none.
- The unit sits after the figure in `title` size and `ink-dim`, on the same baseline.
- Weight carries hierarchy: Bold for figures and headlines, Medium for names and labels,
  Regular for sentences. Nothing is set below 13.
- `figure-xl` appears at most once per screen and caps font scaling at 1.3×; body text is
  never capped.
- Sentence case everywhere. No all-caps, no letter-spaced labels.

## 4. Space, shape, depth

- **Spacing:** 4-point scale from the front matter. Screen side padding is 16. Gaps
  between sibling groups use `gap`, not margins. Vertical rhythm is tight: 8 between a
  figure and its caption, 16 between groups.
- **Rounded by default:** tiles and goal rows 20, inputs 14, sheet 28 (top corners);
  buttons, chips, strips, the bar and tracks full. No square corner anywhere.
- **Depth:** no shadows and no elevation. Layers are separated by tone (`bg` → `tint`) or
  a 1px `line`, and sheets by the `scrim`.
- **No nesting:** a block never contains another block.

## 5. Components

**Overview header.** Compact, no band:
- one `label` line: what is measured ("Birikimin, Türk lirası olarak")
- the total in `figure-xl`, the decimals and unit set smaller in `ink-dim`
- one row: the change (`figure-m`, glyph, signed amount, percent, "bugün") on the left,
  the yardstick switch on the right
- in lira only, the real return line: "Enflasyona göre" in `caption` `ink-dim`, then the
  change against inflation with glyph, "≈" and gain or loss colour; the whole line is a
  48dp button that opens how it was worked out (index, period, source)
- the yardstick contrast line, only when true, in `caption`
The source stamp moves to the foot of the map.

**Pay haritası (the map).** A squarified treemap of the holdings in the current
yardstick, a little taller than wide (1.15 × its width, at least 280dp). It never fills
the whole screen: what is left stays empty, so the page breathes.
- Tiles are separated by an 8dp `bg` gap, every corner rounded (20).
- Inside each tile, top left: name (`label`); bottom left: value (`figure-m`, its size
  stepping down to 15 in small tiles) and share (`caption`). Text uses the field's text
  colour.
- A tile narrower or shorter than 56dp shows only its share; one narrower than 100dp
  shows its name and share. The value is always read aloud and shown on the asset page.
- With more than four holdings, those under 5% join one "Diğer" strip (a full-radius
  pill in the `other` field) under the map. Tapping it lists them.
- Tapping a tile opens the asset page. Each tile is a button whose label is the full
  sentence ("Gram altın, 1.031.250 lira, birikiminin yüzde 40'ı, bugün yüzde 4,2 arttı").
- Under the map: the source stamp on the left, "Tüm işlemler" and "Fiyatlar" as quiet
  links on the right, all on one line.

**Yardstick switch.** A compact segmented control (36dp tall, 48dp hit area), full
radius, on `tint`: `₺ · $ · € · gr`. The selected segment is `lemon` with `on-lemon`
text. Changing it redraws the map and every value in the app.

**Asset page.** A slim header strip in the asset's field colour (56dp, the field's text
colour) with the name and the back action. Under it a 2×2 grid of key figures without
boxes: value (the screen's `figure-xl`), quantity, average cost, gain. Then today's buy
and sell price on one line, then the transactions as a tight list: date, side, quantity
and amount in aligned tabular columns, rows 48dp, separated by `line`.

**Goal row.** Goals are stacked, one per row, full width, on `tint` with radius 20 and a
12dp gap:
- first line: the goal's name (`title`) on the left, progress in its own unit on the
  right (`figure-l` for the amount held, `ink-dim` for "/ 20 çeyrek")
- a full-width 8dp track on `bg`, filled with the field's mark colour
- one `caption` line: what is left ("8 çeyrek kaldı"), or "Hedefe ulaştın." when full,
  and the target date on the right when set
About 92dp per goal, so six goals fit on one screen.

**Transaction sheet.** One bottom sheet, one screen, no steps:
- Buy/sell segmented control.
- Assets as a 4×2 grid of 48dp chips, each in its field colour with its fixed text
  colour; the selected chip gets a 2dp `ink` ring and a check glyph.
- Quantity as a large input (`figure-xl` within the sheet) with the unit beside it.
- Date chips: Bugün, Dün, Tarih….
- Unit price prefilled from today's quote; for a past date the one-tap offer row
  "O günün fiyatı ≈ … · Kullan".
- "Not ekle" opens the note.
- Footer that never scrolls away: the total (`figure-m`) above the primary button
  "Kaydet". Edit adds Delete beside it.
Opened from an asset page, that asset is preselected. Today's purchase is four taps:
add, asset, quantity, Kaydet.

**Buttons.**
- Primary: `ink` fill, `bg` text, full radius, 52dp tall. At most one per screen.
- Tonal: `tint` fill, `ink` text, full radius.
- Quiet: text only, `ink`, underlined, 48dp hit area.
- Destructive: `tint` fill, `loss` text, full radius. Only for Delete.

**Navigation bar.** A floating pill, 56dp tall, 12dp above the bottom edge (plus the
system inset), 16 from the sides. Ground `bg` at 90% opacity with a 1px `line` outline; no
blur, no shadow. Three destinations (Overview, Goals, Settings) shown as glyphs only;
the selected one grows into a `tint` pill with its glyph and label, so the label appears
when you tap it (`standard` motion, off with reduce motion). Every destination keeps a
48dp target and its label as the screen-reader name. The add button sits at the right
end: a 44dp lemon circle with a plus, labelled "Ekle" for screen readers. On screens
without the bar (asset page, lists), the add action is a lemon pill in the same place.
Scrolling content passes under the bar, and every scroll view ends with bottom padding
equal to the bar's height plus its margin, so nothing is ever left hidden behind it.

**Glyphs.** Drawn in-project as SVG, 2dp stroke, rounded joins: overview, goals,
settings, add, check, direction arrows, source, export. No icon library used as-is.

**Empty states.** One sentence and one action, no illustration. Overview without
holdings shows the header with 0 and, in place of the map, an empty `tint` field the same
size with the sentence "Henüz bir şey yok. İlk alımını ekle; haritan burada çizilir."
and the primary button.

## 6. Voice

Calm, plain, exact. The app reports; it never cheers, warns dramatically or advises.

- Numbers lead, words explain. A sentence never repeats what a figure already says.
- **No advice, no predictions.** Never "iyi zaman", "fırsat", "almalısın" / "good time to
  buy", "opportunity".
- Speak to the user directly (sen / you), in short sentences.
- Always say where a number comes from and how old it is when it matters.
- No emoji, no exclamation marks, no placeholder copy.
- TR and EN are written separately, not translated word by word.

| Moment | TR | EN |
|---|---|---|
| Overview label | Birikimin, gram altın cinsinden | Your savings, in grams of gold |
| Contrast line | TL'de %41 arttı, gram altında %3 azaldı. | Up 41% in lira, down 3% in gold. |
| Real return | Enflasyona göre ≈ −%4,3 | Against inflation ≈ −4.3% |
| Small holdings | Diğer | Other |
| Goal reached | Hedefe ulaştın. | Goal reached. |
| Offline | Çevrimdışısın. Fiyatlar 3 saat önceki. | You're offline. Prices are from 3 hours ago. |
| Privacy | Hiçbir verin bu telefondan çıkmaz. İnternet yalnızca fiyatlar için. | None of your data leaves this phone. The internet is only for prices. |

## 7. Motion

Material 3 emphasized easing. Motion is used only where it tells the user what changed:
- map tiles moving to their new size after a save, delete or yardstick change
  (`standard`)
- sheet open and close (`standard`)
- figures changing value, as a short vertical digit roll (`figure`)
- press feedback on buttons, chips and tiles (`quick`, scale 0.97)

Only transform and opacity animate. The system reduce-motion setting turns all of it
off. No looping animation, no parallax, nothing animates on load.

## 8. Guardrails

1. One `figure-xl` per screen.
2. Colour only for data, direction and the one lemon action.
3. No text on a field except in the field's fixed text colour.
4. No charts other than the map and goal tracks. A chart has to answer a question the
   figure doesn't.
5. No illustrations or mascots. Type, numbers and the map carry the personality.
6. Only the navigation bar floats, and nothing rests under it: every screen's last row
   is reachable and uncovered.

## 9. Forbidden

- Gradients of any kind, glassmorphism, blur (the navigation bar's 90% ground is plain
  opacity, not blur).
- Shadows or `elevation`.
- Cards inside cards; decorative cards around lists.
- Pie and donut charts, sparklines as decoration, candlesticks.
- Stock icon libraries used as-is (Lucide, MaterialIcons, etc.).
- Default React Native look: bordered `TextInput`, `TouchableOpacity` fade, platform
  `Switch`.
- Emoji as icons or decoration.
- Red/green as the only signal of direction.
- Hard-coded colours, sizes or font names outside `src/shared/theme/`.
- Lorem ipsum, "Click here", or any placeholder copy.
