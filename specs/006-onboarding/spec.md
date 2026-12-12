# Feature Specification: Onboarding

**Feature Branch**: `006-onboarding`

**Created**: 2026-12-12

**Status**: Draft

## Clarifications

### Session 2026-12-12

The owner asked for this round to run without questions; these were decided in the
spirit of the constitution and DESIGN.md and are open to change.

- Q: Who sees it? → A: Only a first run with no data: no transactions and no goals.
  Someone updating an app that already holds data never sees it.
- Q: How long? → A: Three short steps, each a heading and a few sentences, with one
  useful choice where it fits: language on the first, yardstick on the second, importing
  a backup on the third. Skip is offered on every step.
- Q: Pictures? → A: None. DESIGN.md forbids illustrations; type carries it.
- Q: Can it be shown again? → A: No. Everything it sets can be changed later in Settings
  or on Overview, and it says so.

**Input**: roadmap "Onboarding: a short first-run introduction" (v1).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Understand the app on first open (Priority: P1)

A person installs the app and opens it. Instead of an empty Overview they read what the
app does (records currency and gold, live prices, backdated purchases), choose the
language, choose the unit they want to see their savings in, and read that their data
stays on the phone. They tap Start and land on Overview, ready to add their first
purchase.

**Why this priority**: the yardstick is the app's main idea and is easy to miss; a
first-time user should meet it before an empty screen.

**Independent Test**: fresh install, open; walk the three steps; Overview shows in the
chosen language and unit; reopening the app goes straight to Overview.

**Acceptance Scenarios**:

1. **Given** a fresh install, **When** the app opens, **Then** step 1 of 3 shows instead
   of Overview.
2. **Given** step 1, **When** the user chooses English, **Then** the steps continue in
   English, and the choice is the same as in Settings.
3. **Given** step 2, **When** the user picks gr, **Then** Overview later shows their
   savings in grams.
4. **Given** any step, **When** the user taps Skip, or Start on step 3, **Then** Overview
   opens and the introduction never shows again.
5. **Given** step 2 or 3, **When** the user presses the system back, **Then** the
   previous step shows.

---

### User Story 2 - Bring my data to a new phone at once (Priority: P2)

On a new phone, step 3 offers "Import a backup". They pick the file they exported; their
data is loaded and Overview opens with it.

**Why this priority**: a person moving phones should not have to find Settings first.

**Independent Test**: fresh install, step 3 → Import; pick an export; Overview shows
the imported data; the introduction does not show again.

**Acceptance Scenarios**:

1. **Given** step 3, **When** the user imports a valid file, **Then** its data is loaded
   (nothing to replace, so no confirmation), and Overview opens.
2. **Given** an invalid file, **Then** the reason shows on step 3 and the user can try
   again or start without it.
3. **Given** the file dialog is cancelled, **Then** step 3 stays as it was.

---

### Edge Cases

- **App updated with data present**: the introduction is marked seen without showing.
- **Closed mid-way**: a later open starts at step 1 again; choices already made stay.
- **Largest font**: every step scrolls; buttons stay reachable.
- **Screen reader**: each step's heading is announced with its place ("Step 1 of 3").

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: On a run where no transactions and no goals exist and the introduction has
  not been seen, the app MUST show it before Overview.
- **FR-002**: The introduction MUST have three steps with a visible place ("1 / 3"):
  what the app does with a language choice; the yardstick with its choice; privacy with
  an import option.
- **FR-003**: Each step MUST offer Next (Start on the last); steps 1–2 MUST offer Skip;
  the system back MUST go to the previous step.
- **FR-004**: Finishing, skipping or importing MUST mark the introduction seen on the
  device, so it never shows again; with data present it MUST be marked seen silently.
- **FR-005**: Choices made in it MUST be the same settings as in Settings and Overview,
  and the text MUST say they can be changed there.
- **FR-006**: Importing from step 3 MUST use the same checks as Settings import and show
  its reasons on refusal.
- **FR-007**: TR/EN, screen reader, largest font, dark theme, no illustrations, voice as
  in DESIGN.md (no advice, no exclamation marks).

### Key Entities

- **Introduction seen**: one setting on the device, written once.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time user reaches Overview in at most 3 taps (or 1 with Skip).
- **SC-002**: The introduction never shows to a user with data, in 100% of upgrades.
- **SC-003**: Cold start to the first step is no slower than to Overview today.
- **SC-004**: No new permission or package; APK growth under 30 KB.

## Assumptions

- No animation between steps beyond the system's; reduce-motion needs nothing extra.
- No "show again" setting: the text it shows is short and everything is reachable
  elsewhere.
