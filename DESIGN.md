---
version: 2.0.0
direction: "Kavanozlar" — savings you can see filling
description: >
  Every holding and every goal is a jar, filled to a level that means something: a
  holding's share of the savings, or how far a goal has come. One lemon field carries the
  app's identity; ink carries everything else. Numbers stay large, aligned and outside
  the fill, so the picture never costs readability.
colors:
  light:
    bg: "#FFFDF2"
    surface: "#FFFFFF"
    glass: "#F1ECD2"     # inside of an empty jar; ground for inputs, chips, tracks
    lemon: "#F6DF45"     # the identity field and the add action
    on-lemon: "#1F1C0C"
    ink: "#1F1C0C"
    ink-dim: "#605A43"
    line: "#E4DEC2"
    gain: "#17723F"
    loss: "#B42318"
    asset-gold: "#B07A06"
    asset-1: "#2E7D57"
    asset-2: "#3D63B8"
    asset-3: "#A2477F"
    scrim: "#1F1C0C99"
  dark:
    bg: "#14130C"
    surface: "#1D1B13"
    glass: "#262419"
    lemon: "#E2CB3C"
    on-lemon: "#1F1C0C"
    ink: "#F6F1DA"
    ink-dim: "#B4AE95"
    line: "#34311F"
    gain: "#4DC48B"
    loss: "#FF8070"
    asset-gold: "#E0AE3E"
    asset-1: "#6FC39A"
    asset-2: "#8FAEF0"
    asset-3: "#E394C5"
    scrim: "#000000B3"
typography:
  family: Onest (SIL OFL 1.1), static instances
  files:
    - Onest-Regular    # wght 400
    - Onest-Medium     # wght 500
    - Onest-Bold       # wght 700
  scale:
    figure-xl: { weight: Bold, size: 44, lineHeight: 1.05, letterSpacing: -0.03, tabular: true }
    figure-l:  { weight: Bold, size: 28, lineHeight: 1.1, letterSpacing: -0.02, tabular: true }
    figure-m:  { weight: Medium, size: 18, lineHeight: 1.25, tabular: true }
    headline:  { weight: Bold, size: 26, lineHeight: 1.15, letterSpacing: -0.02 }
    title:     { weight: Medium, size: 17, lineHeight: 1.3 }
    body:      { weight: Regular, size: 16, lineHeight: 1.45 }
    label:     { weight: Medium, size: 14, lineHeight: 1.3 }
    caption:   { weight: Regular, size: 13, lineHeight: 1.35 }
spacing: [0, 4, 8, 12, 16, 20, 24, 32, 40, 56]
radius:
  input: 10
  block: 24     # goal rows, the overview band's lower corners
  sheet: 28     # top corners of bottom sheets only
  full: 999     # buttons, chips, segmented control, navigation bar
jar:
  stroke: 2       # outline in ink-dim
  lid: 6          # lid height; lid radius 3
  shoulder: 14    # body top corner radius
  base: 10        # body bottom corner radius
touchTarget: 48
motion:
  quick: 120ms
  standard: 250ms
  figure: 400ms
  fill: spring    # damping 18, stiffness 160; settles in about 300ms
  easing: emphasized-decelerate   # cubic-bezier(0.05, 0.7, 0.1, 1.0)
---

# DESIGN.md

This file defines how the app looks and speaks. It sits under the constitution
(`.specify/memory/constitution.md`, Principles VI and VII). The front matter holds the
tokens; `src/shared/theme/` is their TypeScript mirror and must not drift from it.

The product name is not part of the visual language. The lemon is a colour, not a logo:
nothing here may depend on the name, so it can change without a redesign.

## 1. The idea

People save in jars: a jar of quarters for the house, a jar of dollars for a trip. This
app draws those jars. You see at a glance what you hold, how much of it is which, and how
far each goal has come. The number is still the answer; the jar is how you find it.

Four rules carry the whole system:

1. **A jar's level always means something.** On Overview it is the holding's share of
   the savings. On Goals it is the progress to the target. A jar is never decoration and
   never filled at random.
2. **Numbers sit outside the fill.** Names, values and percentages are set on plain
   ground, above or beside the jar, never on top of colour. The picture can't hurt
   readability.
3. **The yardstick is always visible.** A figure is never shown without its unit, and
   the unit is the one the user chose.
4. **One lemon field per screen, at most.** Lemon is the identity. It marks the overview
   band and the add action. Ink does every other job.

Structure follows Material 3 (navigation bar, bottom sheets, segmented buttons), restyled
with these tokens so it never looks like an unstyled library.

## 2. Color

- **Neutrals carry the UI:** `bg`, `surface`, `glass`, `ink`, `ink-dim`, `line`.
  - Primary buttons are filled with `ink` and labelled in `bg`.
  - `glass` is the inside of an empty jar. It is also the ground for inputs, chips,
    segmented controls and progress tracks, so "empty" looks the same everywhere.
- **Lemon** fills two things only:
  - the overview band
  - the add button in the navigation bar
  Text on lemon is always `on-lemon`, in both themes.
- **Gain and loss** colour only the change line, its glyph and the one destructive action
  (Delete). Never a row, never a background. Direction is always also shown by the glyph
  (▲ ▼ drawn in-project) and a sign.
- **Asset colours** are graphical. They appear only on:
  - the fill of a jar
  - the small swatch before an asset's name in lists
  All gold forms share `asset-gold`. Each currency has one fixed asset colour, set once in
  the asset catalog.
- **Stale prices** get no colour of their own: `ink-dim`, a hollow dot and words.
- **Dark theme** is the same idea at night: a warm near-black, the lemon slightly
  deeper, fills lighter so they don't sink.
- The theme follows the system setting.

### Verified contrast (WCAG 2.1)

| Pair | Light | Dark |
|---|---|---|
| ink / bg | 16.7 | 16.4 |
| ink / glass | 14.4 | 13.7 |
| ink / surface | 17.1 | 15.2 |
| ink-dim / bg | 6.8 | 8.4 |
| ink-dim / glass | 5.8 | 7.0 |
| on-lemon / lemon | 12.7 | 10.4 |
| gain / bg | 5.9 | 8.5 |
| loss / bg | 6.4 | 7.6 |
| loss / glass | 5.5 | 6.4 |
| bg / ink (primary button) | 16.7 | 16.4 |
| asset-gold fill / glass | 3.1 | 7.6 |
| asset-1 fill / glass | 4.2 | 7.4 |
| asset-2 fill / glass | 4.8 | 7.0 |
| asset-3 fill / glass | 4.7 | 6.9 |
| jar outline (ink-dim) / bg | 6.8 | 8.4 |

Every text pair must stay at or above 4.5:1; graphical marks at or above 3:1. Re-check
whenever a colour changes.

## 3. Typography

**Onest is the only family**, bundled as three static instances (React Native on Android
cannot set variable-font axes). It is rounded enough to be warm and plain enough to read
small, and it covers Turkish fully.

- Every figure uses tabular digits (`tnum`), so numbers don't jump when prices update.
- Figures are formatted for the active locale: `12.480,50 ₺` in Turkish, `₺12,480.50` in
  English. Grams show up to two decimals; coin counts show none.
- The unit sits after the figure in `title` size and `ink-dim`, on the same baseline:
  **3,24** gr altın.
- Weight carries hierarchy: Bold for figures and headlines, Medium for names and labels,
  Regular for sentences. Nothing is set below 13.
- `figure-xl` appears at most once per screen and caps font scaling at 1.3×; body text is
  never capped.
- Sentence case everywhere. No all-caps, no letter-spaced labels.

## 4. Space, shape, depth

- **Spacing:** 4-point scale from the front matter. Screen side padding is 20. Gaps
  between sibling groups use `gap`, not margins.
- **Radius by role:**

  | Element | Radius |
  |---|---|
  | buttons, chips, segmented control, navigation bar | full |
  | goal rows, overview band (lower corners) | 24 |
  | bottom sheets (top corners only) | 28 |
  | inputs | 10 |
  | jars | drawn: shoulder 14, base 10 (front matter `jar`) |

- **Depth:** no shadows and no elevation. Layers are separated by tone (`bg` → `surface`
  → `glass`) or a 1px `line`, and sheets by the `scrim`.
- **No nesting:** a block never contains another block.

## 5. Components

**Jar.** The one picture in the app, drawn in-project as SVG.
- A lid (a short rounded bar), a neck, and a body with rounded shoulders and base.
- Outline 2dp `ink-dim`; inside `glass`; fill in the asset colour from the bottom up to
  its level, with a flat top edge. No gloss, no highlight, no gradient, no wobble.
- Levels below 4% still show a 4% sliver so a small holding is visible; 0 is empty.
- Sizes: `l` 120dp tall (Overview grid, asset page), `m` 72dp (goal rows), `s` 20dp
  (inline swatch in the transaction sheet).
- Screen readers never meet the drawing alone: the jar's container reads the sentence
  ("Gram altın, birikiminin yüzde 40'ı, 1.031.250 lira").

**Overview band.** The one lemon field. It runs edge to edge under the status bar, with
24 lower corners:
- one `label` line: what is measured ("Birikimin, gram altın cinsinden")
- the total in `figure-xl` with its unit
- the change line in `figure-m` on an `on-lemon` pill in `lemon`: glyph, signed amount,
  percent, period
- the yardstick switch
- the source stamp
The yardstick contrast line, when true, sits directly under the band on `bg`.

**Yardstick switch.** A segmented control, full radius: `₺ · $ · € · gr`. On the band it
is a 12% `on-lemon` ground with the selected segment in `on-lemon` and lemon text;
anywhere else `glass` with the selected segment in `ink` and `bg` text.

**Jar grid.** Overview's holdings: two columns of `l` jars, only assets held, largest
value first. Above each jar: name (`title`); below it: value in the yardstick
(`figure-m`) and share with change (`caption`, direction coloured). Tapping opens the
asset page. At font scale above 1.3, or width under 360dp, it becomes one column of
rows with an `m` jar on the left.

**Asset page.** An `l` jar beside the key figures (value, quantity, average cost, gain),
then the transactions as a flat list on `bg`: date, side, quantity and amount in aligned
tabular columns, separated by `line`. This page is dense on purpose; it is where the
details live.

**Goal row.** `surface`, block radius: an `m` jar on the left, filled to progress; on the
right the name (`title`), progress in its own unit (`figure-l`: **12** / 20 çeyrek) and
one `caption` line ("8 çeyrek kaldı"). Reached: the jar is full and the caption says
"Hedefe ulaştın." Over target: full, caption "3 çeyrek fazlası".

**Transaction flow.** One bottom sheet, two steps, never more:
1. **Ne?** Buy/sell segmented control on top, then assets in two labelled groups
   (Döviz, Altın) as large chips on `glass`. Tapping an asset moves to step 2. Opened
   from an asset page, this step is skipped.
2. **Kaç?** The chosen asset as a row with an `s` jar (tap to go back), the quantity as a
   large input with its unit, date chips (Bugün, Dün, Tarih…), the unit price prefilled
   from today's quote, and, for a past date, the offer row "O günün fiyatı ≈ … ·
   Kullan". A "Not ekle" link opens the note. The footer holds the total in
   `figure-m` directly above the primary button "Kaydet"; it never scrolls away.
Edit opens on step 2 with Delete in the footer.

**Buttons.**
- Primary: `ink` fill, `bg` text, full radius, 52dp tall. At most one per screen.
- Tonal: `glass` fill, `ink` text, full radius.
- Quiet: text only, `ink`, 48dp hit area.
- Destructive: `glass` fill, `loss` text, full radius. Only for Delete.

**Navigation bar.** A floating `ink` bar, full radius, 16 from the bottom edge, with
three destinations (Overview, Goals, Settings) and the add button between them. Selected
item: `bg` pill with `ink` glyph and label; others `bg` at 70%. Labels are always shown.
The add button is a 48dp lemon circle with an `on-lemon` plus; it opens the transaction
flow from any tab. Content gets bottom padding so the bar never covers the last row.

**Glyphs.** Drawn in-project as SVG, 2dp stroke, rounded joins: overview, goals,
settings, add, direction arrows, source, export, jar. No icon library used as-is.

**Empty states.** One sentence, one action and one empty jar outline:
"Kavanozların boş. İlk alımını ekle; değerini her gün senin seçtiğin birimde
hesaplarım."

## 6. Voice

Warm, plain, exact; a grown-up voice, never cute. The app reports; it never cheers,
warns dramatically or advises.

- Numbers lead, words explain. A sentence never repeats what a figure already says.
- Questions are allowed where the user is choosing ("Ne aldın?", "Kaç tane?"), and
  nowhere else.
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
| Sheet step 1 | Ne aldın? / Ne sattın? | What did you buy? / What did you sell? |
| Sheet step 2 | Kaç çeyrek? | How many quarters? |
| Goal reached | Hedefe ulaştın. | Goal reached. |
| Offline | Çevrimdışısın. Fiyatlar 3 saat önceki. | You're offline. Prices are from 3 hours ago. |
| Privacy | Hiçbir verin bu telefondan çıkmaz. İnternet yalnızca fiyatlar için. | None of your data leaves this phone. The internet is only for prices. |

## 7. Motion

Material 3 emphasized easing. Motion is used only where it tells the user what changed:
- a jar filling or emptying to its new level after a save, delete or yardstick change
  (`fill`, a spring that settles in about 300ms)
- sheet open, close and step change (`standard`)
- figures changing value, as a short vertical digit roll (`figure`)
- press feedback on buttons and chips (`quick`, scale 0.97)

Only transform and opacity animate, except the jar fill height. The system reduce-motion
setting turns all of it off. No looping animation, no parallax, nothing animates on load.

## 8. Guardrails

1. One `figure-xl` per screen.
2. One lemon field per screen; the add button doesn't count.
3. No text on a fill. No jar without a meaning.
4. No charts other than jars and goal progress. A chart has to answer a question the
   figure doesn't.
5. The jar is the only drawing. No illustrations, mascots or characters.
6. Asset colours never colour text, buttons or backgrounds.

## 9. Forbidden

- Gradients of any kind, glassmorphism, blur, gloss on jars.
- Shadows or `elevation`.
- Cards inside cards.
- Pie and donut charts, sparklines as decoration, candlesticks.
- Stock icon libraries used as-is (Lucide, MaterialIcons, etc.).
- Default React Native look: bordered `TextInput`, `TouchableOpacity` fade, platform
  `Switch`.
- Emoji as icons or decoration; cute or childish copy.
- Red/green as the only signal of direction.
- Hard-coded colours, sizes or font names outside `src/shared/theme/`.
- Lorem ipsum, "Click here", or any placeholder copy.
