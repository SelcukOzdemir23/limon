---
description: "Task list for 001-foundation-prices"
---

# Tasks: Foundation and Live Prices

**Input**: Design documents from `/specs/001-foundation-prices/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Constitution Principle VIII requires unit tests for business logic (parsers,
Minor4, validation, fallback, freshness). No UI test suites; UI is checked on the emulator
(quickstart.md).

**Organization**: Grouped by user story (spec.md). US1 and US2 are both P1 and share the
price layer; US2 adds offline, stale and fallback behavior on top of US1.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1–US4 from spec.md

---

## Phase 1: Setup

- [X] T001 Scaffold the Expo SDK 56 app at the repository root (TypeScript, `index.ts`, `app.json` with Android package, `minSdkVersion` 29 via expo-build-properties, `userInterfaceStyle: automatic`, no iOS config) and install the dependencies in plan.md Technical Context in `package.json`
- [X] T002 [P] Configure TypeScript strict mode in `tsconfig.json` with the `@/` path alias to `src/`
- [X] T003 [P] Configure ESLint (flat config, TypeScript, React, hooks, Prettier) in `eslint.config.js` and `.prettierrc`, forbidding `any`, and add the network rule of research R5: `no-restricted-globals` for `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` and `no-restricted-imports` for HTTP client packages, everywhere except `src/features/prices/http.ts`
- [X] T004 [P] Configure Jest with the jest-expo preset in `jest.config.js` and npm scripts `lint`, `test`, `typecheck` in `package.json`
- [X] T005 [P] Update `AGENTS.md` with the structure, merge gates and Android build environment (JDK 17, `ANDROID_HOME`), following LibreWake's AGENTS.md

---

## Phase 2: Foundational (blocks every story)

- [X] T006 [P] Mirror DESIGN.md tokens (colors light/dark, type scale, spacing, radius, motion) in `src/shared/theme/tokens.ts` and a `useTheme` hook that follows the system scheme in `src/shared/theme/useTheme.tsx`
- [X] T007 [P] Add the product name as the single source in `src/shared/product.ts` and use it for `app.json` `name` via `app.config.ts` (FR-017)
- [X] T008 [P] Build the i18n layer (typed `tr.ts` / `en.ts` with identical keys, provider choosing by `expo-localization`, number/currency/relative-time helpers on `Intl`) in `src/shared/i18n/`
- [X] T009 [P] Implement Minor4 parsing from source text (`"6121.24"`, `"6.125"` Turkish thousands, `"51,107"` Turkish decimal) and locale formatting in `src/shared/money/minor4.ts`, per research R4
- [X] T010 [P] Unit tests for Minor4 parsing and formatting, including the fixture values in contracts/source-adapter.md, in `src/shared/money/minor4.test.ts`
- [X] T011 [P] Open the SQLite database and run `PRAGMA user_version` migrations; migration 1 creates `quote_cache` (data-model.md `Quote.asset_id`, `Quote.source_id`, `Quote.bid`, `Quote.ask`, `Quote.fetched_at`, `Quote.source_time`) and `source_status` (data-model.md `Source status.source_id`, `.last_success_at`, `.last_error_at`, `.last_error`) in `src/shared/db/`
- [X] T012 [P] Shared components on tokens only: `Text` (type scale, tabular figures, font-scale cap for figure styles), `Button` (primary/tonal/quiet), `BottomSheet`, `Glyph` (in-project SVG: overview, goals, settings, source, arrows), `ErrorBoundary` in `src/shared/components/`
- [X] T013 Root layout: load Geist via `@expo-google-fonts/geist`, theme and i18n providers, DB init, splash until ready, error boundary in `app/_layout.tsx`
- [X] T014 Bottom navigation with Overview, Goals, Settings (Material 3 bar per DESIGN.md §5, labels always shown, 48dp targets) in `app/(tabs)/_layout.tsx`
- [X] T015 Asset catalog with the 8 assets in list order (data-model.md `Asset.id`, `Asset.kind`, `Asset.unit`, `Asset.nameKey`, `Asset.color`, `Asset.order`) in `src/features/prices/assets.ts`

**Checkpoint**: the app launches on the emulator with three empty tabs in both themes and languages.

---

## Phase 3: User Story 1 — See today's prices, with where they come from (P1) 🎯 MVP

**Goal**: Overview lists all 8 assets with bid (large) and ask (small), source and fetch time; pull to refresh; the stamp opens the sources sheet.

**Independent Test**: quickstart.md rows 1–3.

- [X] T016 [US1] Implement the only network module (GET, fixed URL, `credentials: 'omit'`, one header `Cache-Control: no-cache` (research R5), 8 s `AbortController` timeout, typed errors `network | timeout | http`) in `src/features/prices/http.ts`
- [X] T017 [P] [US1] Truncgil adapter per contracts/source-adapter.md (codes in research R1, `Update_Date` as Europe/Istanbul) in `src/features/prices/sources/truncgil.ts`
- [X] T018 [P] [US1] Altınkaynak adapter (Gold and Currency bodies, Turkish number strings, `GuncellenmeZamani`) in `src/features/prices/sources/altinkaynak.ts`
- [X] T019 [P] [US1] TCMB adapter (`today.xml`, `ForexBuying`/`ForexSelling`, bulletin date) in `src/features/prices/sources/tcmb.ts`
- [X] T020 [P] [US1] Copy `specs/001-foundation-prices/contracts/fixtures/` to `src/features/prices/sources/__fixtures__/` and unit-test each adapter against the expected values in contracts/source-adapter.md in `src/features/prices/sources/*.test.ts`
- [X] T021 [US1] Source registry (data-model.md `Source.id`, `Source.name`, `Source.website`, `Source.assets`, `Source.fetch` as the adapter of contracts/source-adapter.md) and per-asset source order in `src/features/prices/sources/index.ts`
- [X] T022 [US1] Quote validation of research R7 (data-model.md `Quote.bid`, `Quote.ask`; adds the 20% rule against the cached bid) in `src/features/prices/validate.ts`
- [X] T023 [US1] Refresh with per-asset fallback (all sources in parallel, first valid quote per asset wins, source status per source) per contracts/source-adapter.md "Fallback contract" in `src/features/prices/refresh.ts`
- [X] T024 [P] [US1] Unit tests for validation and fallback (source 1 down, source 1 invalid for one asset, all down) in `src/features/prices/refresh.test.ts`
- [X] T025 [US1] Cache read/write for quotes and source status in `src/features/prices/cache.ts`
- [X] T026 [US1] Zustand price store: load cache on start, refresh on start, on `AppState` active after ≥ 60 s, and on demand; one refresh at a time (research R6) in `src/features/prices/store.ts`
- [X] T027 [P] [US1] `PriceRow`: swatch, asset name, bid in `figure-m`, ask small, accessible label reading both prices in `src/features/prices/components/PriceRow.tsx`
- [X] T028 [P] [US1] `SourceStamp`: source name(s) and latest fetch time, tappable, in `src/features/prices/components/SourceStamp.tsx`
- [X] T029 [P] [US1] `SourcesSheet`: every source with assets supplied, the source's own publish time (data-model.md `Quote.source_time`), last success and last error in `src/features/prices/components/SourcesSheet.tsx`
- [X] T030 [US1] Overview screen: label, price list, stamp, sheet, pull to refresh in `app/(tabs)/index.tsx`

**Checkpoint**: quickstart rows 1–3 pass on the emulator.

---

## Phase 4: User Story 2 — Prices without internet or when a source fails (P1)

**Goal**: offline shows cached prices with age; stale after 1 h; fallback named; no-price and never-online states.

**Independent Test**: quickstart.md rows 4–7.

- [X] T031 [US2] Freshness (data-model.md "Derived state": fresh ≤ 1 h, age clamped at 0) and offline flag in `src/features/prices/freshness.ts` and `src/features/prices/store.ts`
- [X] T032 [P] [US2] Unit tests for freshness and the offline flag in `src/features/prices/freshness.test.ts`
- [X] T033 [US2] Stale and offline presentation: hollow dot, age in words, "offline" in the stamp; per-row "no price yet" in words in `src/features/prices/components/SourceStamp.tsx` and `PriceRow.tsx`
- [X] T034 [US2] Never-online empty state with one retry button in `app/(tabs)/index.tsx`
- [X] T035 [US2] Debug-only source override (disable a source in dev builds, absent from release) to run quickstart row 6 in `src/features/prices/sources/index.ts`

**Checkpoint**: quickstart rows 4–7 pass on the emulator.

---

## Phase 5: User Story 3 — Know that nothing leaves the phone (P2)

**Goal**: Settings shows the privacy statement and the active sources.

**Independent Test**: quickstart.md row 8.

- [X] T036 [US3] Settings screen: privacy statement (DESIGN.md §6 copy), sources with assets covered and website links, app version in `app/(tabs)/settings.tsx`

---

## Phase 6: User Story 4 — Finished from the first screen (P2)

**Goal**: language, theme and tabs feel complete; Goals is honest.

**Independent Test**: quickstart.md rows 9–10.

- [X] T037 [US4] Goals screen: one sentence that goals come in a later version, no placeholder copy, in `app/(tabs)/goals.tsx`
- [X] T038 [US4] App icon and splash in Ledger neutrals, without name motifs (DESIGN.md), via `app.json` and `scripts/build-icon.py`

---

## Phase 7: Polish & cross-cutting

- [X] T039 Verify Geist tabular figures on the emulator; switch figure styles to Geist Mono if `tnum` is not applied (research R9) in `src/shared/theme/tokens.ts`
- [X] T040 Accessibility pass: TalkBack labels, largest font size, AA contrast, 48dp targets on every screen (quickstart row 11)
- [X] T041 [P] Record decisions (sources and their risks, Minor4, network rule, SQLite) in `docs/DECISIONS.md` and add `docs/ROADMAP.md` with 001 status
- [X] T042 [P] README: what the app is, privacy, sources, the spec-driven workflow, build steps in `README.md`
- [X] T043 Run all merge gates and the full quickstart walkthrough on the emulator, timing cached-price display (SC-002, < 1 s) and fresh prices (SC-001, < 3 s); record results in `specs/001-foundation-prices/checklists/device-validation.md`

---

## Dependencies & execution order

- Setup (T001–T005) → Foundational (T006–T015) → US1 → US2. US3 and US4 need only Foundational and the registry (T021) for US3.
- Inside US1: T016–T019 → T021 → T022–T023 → T025 → T026 → T030; components T027–T029 in parallel with the logic.
- Polish after the stories it touches.

## Parallel examples

- Foundational: T006, T007, T008, T009, T011, T012 together.
- US1: T017, T018, T019 (three adapters), then T027, T028, T029 (three components).

## Implementation strategy

1. Setup + Foundational, check the empty app on the emulator.
2. US1 (MVP): live prices with sources; emulator rows 1–3.
3. US2: offline, stale, fallback; rows 4–7.
4. US3 + US4, then Polish and the full walkthrough; open the PR.
