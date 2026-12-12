---
version: 1.0.0
direction: "Ledger" — quiet paper, loud numbers
description: >
  A calm, monochrome interface built on Material 3 structure. Numbers are the content:
  one large figure per screen, set in tabular digits, in the unit the user chose. Color
  is reserved for meaning: gain, loss, and which asset a part of the portfolio is.
colors:
  light:
    bg: "#F6F6F3"
    surface: "#FFFFFF"
    tint: "#ECECE7"
    ink: "#15171A"
    ink-dim: "#5A5F66"
    line: "#DEDED8"
    gain: "#17723F"
    loss: "#B42318"
    asset-gold: "#8A5E0C"
    asset-1: "#2F6B4F"
    asset-2: "#33589E"
    asset-3: "#8A3F6E"
    scrim: "#15171A99"
  dark:
    bg: "#0F1113"
    surface: "#181B1E"
    tint: "#23272B"
    ink: "#EDEFF1"
    ink-dim: "#A2A8AF"
    line: "#2B3035"
    gain: "#4DC48B"
    loss: "#FF8070"
    asset-gold: "#D6A642"
    asset-1: "#6FB894"
    asset-2: "#86A6E6"
    asset-3: "#D98BBE"
    scrim: "#000000B3"
typography:
  family: Geist (SIL OFL 1.1), static instances
  files:
    - Geist-Regular    # wght 400
    - Geist-Medium     # wght 500
    - Geist-SemiBold   # wght 600
  scale:
    figure-xl: { weight: SemiBold, size: 56, lineHeight: 1.0, letterSpacing: -0.03, tabular: true }
    figure-l:  { weight: SemiBold, size: 32, lineHeight: 1.05, letterSpacing: -0.02, tabular: true }
    figure-m:  { weight: Medium, size: 18, lineHeight: 1.25, tabular: true }
    headline:  { weight: SemiBold, size: 24, lineHeight: 1.2, letterSpacing: -0.01 }
    title:     { weight: Medium, size: 18, lineHeight: 1.3 }
    body:      { weight: Regular, size: 16, lineHeight: 1.45 }
    label:     { weight: Medium, size: 14, lineHeight: 1.3 }
    caption:   { weight: Regular, size: 12, lineHeight: 1.35 }
spacing: [0, 4, 8, 12, 16, 20, 24, 32, 40, 56]
radius:
  input: 12
  block: 20
  sheet: 28     # top corners of bottom sheets only
  full: 999     # buttons, chips, segmented control, progress tracks
touchTarget: 48
motion:
  quick: 150ms
  standard: 250ms
  figure: 400ms
  easing: emphasized-decelerate   # cubic-bezier(0.05, 0.7, 0.1, 1.0)
---

# DESIGN.md

This file defines how the app looks and speaks. It sits under the constitution
(`.specify/memory/constitution.md`, Principles VI and VII). The front matter holds the
tokens; `src/shared/theme/` is their TypeScript mirror and must not drift from it.

The product name is not part of the visual language. Nothing here (color, glyph, copy)
may depend on it, so the name can change without a redesign.

## 1. The idea

Most finance apps shout: tickers, red and green everywhere, charts for decoration. This
one is a ledger. The page is quiet, and the number is loud.

Three ideas carry the whole system:

1. **One figure per screen.** Each screen has a single `figure-xl` answer: what your
   savings are worth, how far a goal is, what a holding is worth. Everything else
   supports that figure.
2. **The yardstick is always visible.** A figure is never shown without its unit, and
   the unit is the one the user chose. Switching the yardstick is one tap away on the
   overview.
3. **Color means something.** Neutrals carry the UI. `gain` and `loss` mark direction.
   Asset colors say which asset a part of the portfolio is. Nothing is colored for
   decoration.

Structure follows Material 3 (navigation bar, bottom sheets, segmented buttons, tonal
surfaces), restyled with these tokens so it never looks like an unstyled library.

## 2. Color

- **Neutrals carry the UI:** `bg`, `surface`, `tint`, `ink`, `ink-dim`, `line`.
  - Primary buttons are filled with `ink` and labelled in `bg`.
  - `tint` is the ground for inputs, segmented controls and progress tracks.
- **Gain and loss** color only the change line and its arrow glyph, and `loss` also
  labels the one destructive action (Delete). Never a whole row, never a background. Direction is always also shown by the glyph (▲ ▼ drawn in-project)
  and a sign, so color is never the only signal.
- **Asset colors** are graphical, not text colors. They appear only on:
  - allocation bar segments
  - the small swatch before an asset's name
  - a goal's progress fill
  All gold forms (gram, quarter, half, full, Republic) share `asset-gold`. Each currency
  has one fixed asset color, set once in the asset catalog, so USD is the same color on
  every screen.
- **Stale prices** get no color of their own. They are shown in `ink-dim` with a hollow
  dot and words ("3 saat önce"), because staleness is information, not an alarm.
- **Dark theme** is a near-black graphite, not pure black. Asset and direction colors
  are lighter so they don't sink.
- The theme follows the system setting.

### Verified contrast (WCAG 2.1)

| Pair | Light | Dark |
|---|---|---|
| ink / bg | 16.6 | 16.4 |
| ink / tint | 15.2 | 13.0 |
| ink-dim / bg | 5.9 | 7.9 |
| ink-dim / tint | 5.4 | 6.3 |
| gain / bg | 5.5 | 8.6 |
| loss / bg | 6.1 | 7.7 |
| asset-gold / bg | 5.3 | 8.5 |
| asset-1 / bg | 5.8 | 8.1 |
| asset-2 / bg | 6.4 | 7.8 |
| asset-3 / bg | 6.4 | 7.6 |
| bg / ink (primary button) | 16.6 | 16.4 |

Every text pair must stay at or above 4.5:1; graphical marks at or above 3:1. Re-check
whenever a color changes.

## 3. Typography

**Geist is the only family**, bundled as static instances (React Native on Android
cannot set variable-font axes).

- Every figure uses tabular digits, so numbers don't jump when prices update.
- Figures are formatted for the active locale: `12.480,50 ₺` in Turkish,
  `₺12,480.50` in English. Grams show up to two decimals; coin counts show none.
- The unit sits after the figure in `title` size and `ink-dim`, on the same baseline:
  **3,24** gr altın.
- `figure-xl` appears at most once per screen. It caps font scaling at 1.3× so it never
  breaks the layout; body text is never capped.
- No all-caps body text. `label` may be used for section names, in sentence case.

## 4. Space, shape, depth

- **Spacing:** 4-point scale from the front matter. Screen side padding is 20. Gaps
  between sibling groups use `gap`, not margins.
- **Radius:**

  | Element | Radius |
  |---|---|
  | buttons, chips, segmented control, progress tracks | full |
  | blocks (overview figure, goal) | 20 |
  | inputs | 12 |
  | bottom sheets (top corners only) | 28 |

- **Depth:** no shadows and no elevation. Layers are separated by tone (`bg` →
  `surface` → `tint`) or a 1px `line`, and sheets by the `scrim`.
- **No nesting:** a block never contains another block. Lists are flat rows separated
  by `line`, sitting directly on `bg`.

## 5. Components

**Overview figure.** The top of the overview screen.
- One `label` line: what is measured ("Birikimin, gram altın cinsinden").
- The total in `figure-xl` with its unit.
- The change line in `figure-m`: glyph, signed amount, percent, period
  ("▲ 0,12 gr · %3,8 · 30 gün").
- The source stamp under it.

**Yardstick switch.** A Material 3 segmented control on `tint`, full radius, directly
under the overview figure: `₺ · $ · € · gr`. The selected segment is `ink` with `bg`
text. Changing it animates the figure (`figure` motion) and changes every value in the
app.

**Yardstick contrast line.** The app's signature sentence, shown under the change line
when the yardstick and the local currency disagree in direction:
"TL'de %41 arttı, gram altında %3 azaldı." It is plain `body`, with the two directions
in `gain` and `loss` plus their glyphs. It appears only when it is true.

**Allocation bar.** One horizontal stacked bar, 12dp tall, full radius, segments in
asset colors with 2dp `bg` gaps. Under it, a legend of rows (swatch, asset, share). No
pie or donut charts.

**Holding row.** Swatch, asset name (`title`) and quantity (`caption`) on the left; value
in the yardstick (`figure-m`) and change (`caption`, direction-colored) on the right.
56dp minimum height. Tapping opens the holding's transactions.

**Source stamp.** `caption`, `ink-dim`: "TCMB · 14:32". When stale, a hollow dot and the
age: "○ 3 saat önce · çevrimdışı". Tapping it shows every source and its last fetch.

**Goal block.** `surface`, block radius:
- the goal's name (`title`)
- progress in its own unit (`figure-l`): **12** / 20 çeyrek
- a progress track (`tint`, full radius, 8dp) filled with the asset's color
- one `caption` line: what is left ("8 çeyrek kaldı")

**Transaction sheet.** A bottom sheet with: buy/sell segmented control, asset picker,
date (default today, past dates allowed), quantity, unit price. Inputs on `tint`, input
radius, no borders; the focused input gets a 2dp `ink` outline. One primary button.

**Buttons.**
- Primary: `ink` fill, `bg` text, full radius, 52dp tall. At most one per screen.
- Tonal: `tint` fill, `ink` text, full radius.
- Quiet: text only, `ink`, 48dp hit area.
- Destructive: `tint` fill, `loss` text, full radius. Only for Delete, so it is never
  mistaken for Close.

**Navigation bar.** Material 3 bottom navigation with three destinations: Overview,
Goals, Settings. Selected item: `ink` glyph inside a `tint` pill indicator. Labels are
always shown.

**Add button.** A Material 3 extended FAB on Overview: `ink` fill, `bg` label
("İşlem ekle"), full radius, no shadow.

**Glyphs.** Drawn in-project as SVG, 2dp stroke, rounded joins: overview, goals,
settings, add, direction arrows, source, export. No icon library used as-is.

**Empty states.** One sentence and one action, never an illustration:
"Henüz bir işlem yok. İlk alımını ekle; değerini her gün senin seçtiğin birimde
hesaplarım."

## 6. Voice

Calm, plain, exact. The app reports; it never cheers, warns dramatically or advises.

- Numbers lead, words explain. A sentence never repeats what a figure already says.
- **No advice, no predictions.** Never "iyi zaman", "fırsat", "almalısın" / "good time
  to buy", "opportunity".
- Speak to the user directly (sen / you), in short sentences.
- Always say where a number comes from and how old it is when it matters.
- No emoji, no exclamation marks, no placeholder copy.
- TR and EN are written separately, not translated word by word.

| Moment | TR | EN |
|---|---|---|
| Overview label | Birikimin, gram altın cinsinden | Your savings, in grams of gold |
| Contrast line | TL'de %41 arttı, gram altında %3 azaldı. | Up 41% in lira, down 3% in gold. |
| Offline | Çevrimdışısın. Fiyatlar 3 saat önceki. | You're offline. Prices are from 3 hours ago. |
| Goal | 20 çeyreğin 12'si hazır. | 12 of 20 quarters saved. |
| Export | Bütün verilerin tek bir dosyada. Nereye koyacağın sana kalmış. | All your data in one file. Where it goes is up to you. |
| Privacy | Hiçbir verin bu telefondan çıkmaz. İnternet yalnızca fiyatlar için. | None of your data leaves this phone. The internet is only for prices. |

## 7. Motion

Calm, Material 3 emphasized easing. Motion is used only for:
- sheet open and close (`standard`)
- figures changing value, as a short vertical digit roll (`figure`)
- the allocation bar re-flowing when the yardstick or holdings change (`standard`)

The system reduce-motion setting turns all of it off. No looping animation, no
parallax, no animated charts on load.

## 8. Guardrails

1. One `figure-xl` per screen.
2. No charts in v1 other than the allocation bar and goal progress. A chart has to
   answer a question the figure doesn't.
3. No illustrations or mascots. Type and numbers carry the personality.
4. Asset colors never color text, buttons or backgrounds.

## 9. Forbidden

- Gradients of any kind, glassmorphism, blur.
- Shadows or `elevation`.
- Cards inside cards.
- Pie and donut charts, sparklines as decoration, candlesticks.
- Stock icon libraries used as-is (Lucide, MaterialIcons, etc.).
- Default React Native look: bordered `TextInput`, `TouchableOpacity` fade, platform
  `Switch`.
- Emoji as icons or decoration.
- Red/green as the only signal of direction.
- Hard-coded colors, sizes or font names outside `src/shared/theme/`.
- Lorem ipsum, "Click here", or any placeholder copy.
