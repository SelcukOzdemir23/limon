# Feature Specification: Foundation and Live Prices

**Feature Branch**: `001-foundation-prices`

**Created**: 2026-12-11

**Status**: Draft

## Clarifications

### Session 2026-12-11

- Q: Which price is shown for gold and currencies: buying, selling or both? → A: Both;
  the bid (dealer buys) is the main figure and the basis for later holding values, the ask
  sits beside it.

**Input**: User description: "Foundation and live prices. The first usable version of the app: an Android app skeleton with the Ledger design system, Turkish and English, and bottom navigation (Overview, Goals, Settings). Its core is a price layer: current prices for the v1 assets (major foreign currencies and Turkish gold forms) fetched from free public sources without an API key, through a single source registry that is the only place allowed to make network requests, with a fallback to a second source, a last-known-price cache so the app works offline, and every price shown with its source and fetch time, marked as stale when old. Overview shows a price list with pull-to-refresh; tapping the source stamp shows every source and its last fetch. Settings shows the privacy statement and the active sources. Transactions, holdings, yardstick, goals, export and inflation come later."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See today's prices, with where they come from (Priority: P1)

A person who saves in gold and foreign currency opens the app and immediately sees the
current price of each asset they care about: US dollar, euro, British pound, gram gold,
quarter, half and full gold coins, and the Republic coin. Every price says which source it
came from and when it was fetched.

**Why this priority**: Prices are what every later feature (holdings, yardstick, goals)
is computed from. On its own it is already useful: an honest, ad-free price board.

**Independent Test**: Install the app on a device with internet, open it, and check that
all v1 assets are listed with a price, a source name and a fetch time.

**Acceptance Scenarios**:

1. **Given** a first launch with internet, **When** the app opens, **Then** the Overview
   lists every v1 asset with its price in Turkish lira within a few seconds, and a source
   stamp with the source name and fetch time.
2. **Given** the Overview is shown, **When** the user pulls down to refresh, **Then**
   prices are fetched again and the fetch time updates.
3. **Given** the Overview is shown, **When** the user taps the source stamp, **Then** a
   sheet lists every source, which assets it supplied, and when it was last fetched
   successfully.

---

### User Story 2 - Prices keep working without internet or when a source fails (Priority: P1)

The app never shows an empty screen just because the network or a source is down. When
the main source fails, prices come from the backup source. When there is no network at
all, the last known prices are shown and clearly marked as old.

**Why this priority**: Constitution Principle II (Honest Numbers) requires offline use
and that an old price is never presented as current. A price board that goes blank is
worse than none.

**Independent Test**: Fetch prices once, switch the device to airplane mode, restart the
app, and check that the last prices are shown with their age and an offline note.
Separately, make the main source unreachable and check that prices still arrive from the
backup source and name it.

**Acceptance Scenarios**:

1. **Given** prices were fetched before, **When** the app opens without internet,
   **Then** the last known prices are shown, each with its original fetch time, and the
   stamp says the app is offline.
2. **Given** the last successful fetch is older than the freshness limit, **When** the
   Overview is shown, **Then** the prices are marked as stale with their age in words.
3. **Given** the main source for an asset fails, **When** prices are refreshed, **Then**
   that asset's price comes from the backup source and the source stamp names it.
4. **Given** every source fails for an asset and there is no cached price, **When** the
   Overview is shown, **Then** that asset shows "no price yet" in words, not zero or a dash
   that looks like a value.
5. **Given** the device has never had internet since install, **When** the app opens,
   **Then** an empty state explains that prices need one connection and offers to retry.

---

### User Story 3 - Know that nothing leaves the phone (Priority: P2)

A privacy-conscious user opens Settings and reads, in plain words, what the app does with
the network: it only downloads public prices, sends nothing about them, and has no
accounts, analytics or ads. The same screen lists the active price sources.

**Why this priority**: Privacy is the app's first principle and part of why someone
would choose it, but it does not block using prices.

**Independent Test**: Open Settings and check the privacy statement and the list of
sources, in both Turkish and English.

**Acceptance Scenarios**:

1. **Given** any state, **When** the user opens Settings, **Then** a privacy statement
   says no user data leaves the phone and the internet is used only for prices.
2. **Given** Settings is open, **When** the user looks at the sources section, **Then**
   every active source is listed by name with the assets it covers and its website.

---

### User Story 4 - An app that feels finished from the first screen (Priority: P2)

The app follows the phone's language (Turkish or English) and light or dark theme, uses
the Ledger design language, and has its three destinations in a bottom bar: Overview,
Goals and Settings. Goals is not built yet and says so honestly.

**Why this priority**: The foundation every later feature is built on; it must be right
once.

**Independent Test**: Switch the device between Turkish and English and between light and
dark; check every screen follows, and that the three tabs work.

**Acceptance Scenarios**:

1. **Given** the device language is Turkish, **When** the app opens, **Then** all text
   and number formats are Turkish; with English, they are English.
2. **Given** the device theme changes, **When** the app is in the foreground, **Then**
   the app switches theme without a restart.
3. **Given** the app is open, **When** the user taps Goals, **Then** a plain screen says
   goals are coming in a later version, with no placeholder text.

---

### Edge Cases

- A source returns a malformed response or a price that is zero, negative, or wildly off
  from the other source: the price is rejected and treated as a failure for that source.
- A source returns only some assets: the missing ones fall back to the next source, the
  rest are kept.
- A refresh is already running when the user pulls again: no second refresh starts.
- The device clock is wrong: ages are computed from the fetch time recorded by the app,
  never shown as negative.
- Markets are closed (weekend, holiday) and the source's price does not change: the
  price is still fresh if it was fetched recently; the source's own publish time, when
  given, is shown in the sources sheet.
- The app is opened many times in a minute: sources are not fetched more often than
  their minimum interval.

## Requirements *(mandatory)*

### Functional Requirements

**Prices**

- **FR-001**: The app MUST show a price in Turkish lira for each v1 asset: US dollar,
  euro, British pound, gram gold (24 carat), quarter, half and full gold coins, and the
  Republic coin.
- **FR-002**: Each asset MUST show both prices: the bid (what a dealer pays the user) as
  the main figure, and the ask (what the user pays a dealer) beside it, smaller. Holding
  values in later features are computed from the bid. An asset whose source gives only
  one price shows that price and says which one it is.
- **FR-003**: Prices MUST be fetched when the app comes to the foreground (if the last
  fetch is older than the minimum interval) and when the user pulls to refresh. The app
  MUST NOT fetch in the background.
- **FR-004**: Each asset MUST have an ordered list of sources. When a source fails or
  returns an invalid price for an asset, the next source MUST be tried.
- **FR-005**: A price MUST be rejected as invalid when it is missing, not a positive
  number, or differs from the previous known price by more than a sanity limit.
- **FR-006**: The last successful price for each asset MUST be kept on the device with
  its source and fetch time, and shown when fetching fails.
- **FR-007**: A price whose fetch time is older than the freshness limit (1 hour) MUST be
  marked as stale, with its age in words.
- **FR-008**: The Overview MUST show a source stamp naming the source(s) in use and the
  latest fetch time; tapping it MUST show every source, the assets it supplied, its last
  successful fetch and last error, if any.

**Privacy**

- **FR-009**: Network requests MUST only be made to the listed price sources, and MUST
  carry no user data or identifiers beyond what the request protocol itself needs.
- **FR-010**: All network access MUST go through one place in the code, and the build
  MUST fail if network access appears anywhere else.
- **FR-011**: Settings MUST show the privacy statement and the list of active sources
  with the assets they cover and their websites.
- **FR-012**: The app MUST NOT include accounts, analytics, crash reporting, ads, or
  remote configuration.

**Foundation**

- **FR-013**: The app MUST support Turkish and English, following the device language,
  with locale-correct number, currency and time formats.
- **FR-014**: The app MUST follow the system light/dark setting, using only the Ledger
  design tokens.
- **FR-015**: The app MUST have a bottom navigation with Overview, Goals and Settings.
- **FR-016**: Every screen MUST meet the accessibility rules of the constitution
  (screen-reader labels, font scaling, AA contrast, 48dp targets, direction not by color
  alone).
- **FR-017**: The product name MUST come from a single place so it can change without
  other code edits.

### Key Entities

- **Asset**: something a user can hold. Has an identifier, a kind (currency or gold), a
  display name per language, a unit (a currency, grams, or coins) and a fixed asset color.
- **Source**: a public price provider. Has a name, website, the assets it covers, a
  minimum fetch interval, and its last success and last error.
- **Price quote**: the bid and ask of one asset in Turkish lira from one source, with the
  fetch time and, if the source gives it, the source's own publish time.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On a normal mobile connection, all v1 asset prices are visible within 3
  seconds of opening the app.
- **SC-002**: With no network, the app opens and shows last known prices in under 1
  second, every one labelled with its age.
- **SC-003**: When the main source is unreachable, 100% of the assets it covered still get
  a price from the backup source, if the backup covers them.
- **SC-004**: An inspection of the code finds no network access outside the source
  registry, and the build check enforces it.
- **SC-005**: Every user-facing text exists in both Turkish and English, and every screen
  passes the constitution's accessibility checks on the emulator.

## Assumptions

- The v1 currency list is USD, EUR and GBP; more can be added later by adding to the
  asset list.
- Gram gold means 24-carat gold; coin prices are the Turkish market's prices for those
  coins, as published by the source.
- The freshness limit is 1 hour and the minimum fetch interval per source is 1 minute.
  Both may be tuned in planning.
- The sanity limit for rejecting a price is a change of more than 20% from the previous
  known price; it may be tuned in planning.
- Which sources to use is decided in planning research: free, key-less, permitted for this
  use, and covering Turkish gold forms. Research also records whether any source offers
  historical prices, for later features; if none does, those features are dropped as the
  constitution requires.
- Holdings, transactions, the yardstick, goals, export and inflation are out of scope for
  this feature; Goals appears only as a tab.
