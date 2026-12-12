# Feature Specification: Interface Pass

**Feature Branch**: `008-interface-pass`

**Created**: 2026-12-12

**Status**: Draft

## Clarifications

### Session 2026-12-12

- Q: Who decides the transaction sheet changes? → A: The owner left them to the
  implementer ("bunları kendin yönetebilirsin"). They are fixed below (US1) and can
  still be changed.
- Q: Which design direction? → A: "Pay haritası" (a treemap of the savings), after the
  jar direction was tried and dropped as cluttered. Function must not be lost, everything
  must stay readable, and the screen must be used efficiently.
- Q: How are goals laid out? → A: Stacked, one per row, full width; never side by side.
- Q: The first build felt cramped ("boğucu"); what changes? → A: Option A of the second
  round: soft field colours, rounded everything (tiles 20, strips full), 8dp gaps, a map
  that does not fill the screen, and Nunito in place of Archivo.
- Q: Navigation bar? → A: Floating and translucent; labels appear only for the selected
  tab, to save space. Modern, comfortable use comes first.

**Input**: roadmap "Interface pass: an easier transaction sheet, a bolder use of colour
(DESIGN.md change, to be discussed with the owner)" (v1).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Add a purchase without reading the whole sheet (Priority: P1)

The person bought 5 quarters today. They tap "Ekle", tap the "Çeyrek" chip, type 5, and see "Toplam 58.000,00 ₺" right above "Kaydet". Today's price is
already filled in. One more tap saves it. The note field is not in the way, and the
person does not have to scroll on a normal phone.

**Why this priority**: adding a transaction is the most frequent action in the app, and
the owner said the sheet must be easy.

**Independent Test**: on a 6.1" phone at default font size, add a buy of an asset in
four taps plus typing, without scrolling the sheet.

**Acceptance Scenarios**:

1. **Given** the sheet opens to add, **Then** one screen shows buy/sell, the assets as a
   4×2 grid of chips in their map colours, quantity, date chips and price; no steps.
   Opened from an asset page, that asset is preselected.
2. **Given** a quantity is typed, **Then** the field shows the asset's unit (adet, gr,
   USD…) next to the number.
3. **Given** a quantity and a price, **Then** the total shows in the footer directly
   above Kaydet and stays visible while the fields scroll.
4. **Given** a new transaction, **Then** the note is a "Not ekle" link; tapping it
   reveals the field and focuses it. When editing a transaction that has a note, the
   field shows open.
5. **Given** the date field, **Then** "Bugün" and "Dün" chips sit beside it, and the
   date picker stays one tap away for any other day.
6. **Given** a past date with a known price for that day, **Then** the offer reads as
   one tappable row ("O günün fiyatı ≈ 11.420 ₺ · Kullan"), not a caption with a
   separate button.

---

### User Story 2 - A design direction of its own (Priority: P2)

The app looks like itself instead of a generic template. Type, layout, shape, motion and
colour come from one idea, so the app is not mistaken for any other.

**Why this priority**: the owner asked for a whole design direction before v1, not only a
colour change. The current Geist-plus-monochrome look is one of the most common
machine-made defaults. It needs a DESIGN.md rewrite and the owner's choice.

**Independent Test**: compare Overview, an asset page, Goals and the sheet before and
after in light and dark themes. Every text pair stays at or above 4.5:1 and every mark
at or above 3:1.

**Acceptance Scenarios**:

1. **Given** the chosen direction "Pay haritası" (treemap), **Then**
   DESIGN.md is amended first, and the screens follow the amended rules.
2. **Given** either theme, **Then** contrast meets the DESIGN.md table, re-checked for
   every new pair.

---

### Edge Cases

- **Largest font size**: the sheet scrolls, but the total and Kaydet stay in the footer.
- **Edit mode**: the asset groups still show, with the current asset selected; Delete
  stays in the footer.
- **Sell with nothing held**: the "held on that day" hint still sits under quantity.
- **TalkBack**: each chip is announced with its name and selected state. The offer
  row reads its whole sentence and the action. The "Not ekle" link announces that it
  opens a field.
- **"Dün" on the 1st of a month or year**: it is plain calendar arithmetic, in the
  device's local date.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The add/edit sheet MUST be one screen: side, asset chips, quantity, date,
  price, past-price offer, note link, and a fixed footer with total and Kaydet.
- **FR-002**: Assets MUST appear as 48 dp chips in their field colours, the selected one
  marked by a ring and a check glyph (not by colour alone).
- **FR-010**: Overview MUST show the holdings as a squarified treemap in the current
  yardstick, filling the height between header and navigation bar (min 280 dp); with more
  than four holdings, those under 5% MUST be grouped in one "Diğer" strip below the map.
  Each tile MUST open its asset page and be read as one sentence by screen readers.
- **FR-011**: Goals MUST be stacked one per row, full width (about 92 dp each).
- **FR-012**: The navigation bar MUST float as a translucent pill showing glyphs only,
  with the selected destination's label revealed; it MUST carry the add action on every
  tab and never leave content hidden at rest (scroll views end with its height as
  padding).
- **FR-003**: The quantity field MUST show the selected asset's unit.
- **FR-004**: The total MUST show in the sheet footer above the primary button once it
  can be computed, and be announced politely to screen readers.
- **FR-005**: The note MUST be collapsed behind a "Not ekle" link for new transactions
  and for edits without a note.
- **FR-006**: The date field MUST offer "Bugün" and "Dün" shortcuts. The future-date
  rule is unchanged.
- **FR-007**: The past-price offer MUST be a single tappable row that fills the price.
- **FR-008**: Type, layout, shape, motion and colour MUST follow the direction the owner
  chooses (US2). A bundled font must be free (OFL) and cover Turkish. DESIGN.md MUST
  be amended in the same branch, before the screens change.
- **FR-009**: No new permission; no package added except the bundled font, which
  replaces the current one (Geist → Nunito, both OFL). All strings in TR and EN; all
  colours and sizes from theme tokens.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Adding today's purchase takes no sheet scrolling at default font size on a
  1080×2400 screen.
- **SC-002**: Taps to add a purchase drop from 5 or more to 4 (open, asset, Kaydet, plus
  typing), when the asset is not preselected.
- **SC-003**: All contrast pairs in DESIGN.md hold after the colour change.
- **SC-004**: APK growth stays under 120 KB (the font swap is about 85 KB of it).

## Assumptions

- The sale rule, price prefill and backdated-price logic are unchanged; only layout and
  presentation move.
- The four design directions shown to the owner are the basis for the discussion. US1's
  sheet decisions are adapted to the chosen direction; the goals stay (no scrolling, asset
  first, total above Save).
