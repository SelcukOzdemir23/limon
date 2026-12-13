<!--
Sync Impact Report
- Version: 1.1.1 → 1.1.2 (PATCH: Principle II allows values derived from sourced data
  when labelled approximate with their inputs named; owner approved 2026-12-11, see
  specs/001-foundation-prices/research.md R2 and specs/003-yardstick/research.md R10)
- Earlier, 1.1.0 → 1.1.1 (PATCH: stack line, Expo Router → React Navigation; owner
  approved 2026-12-11, see specs/002-transactions-holdings/research.md R1)
- Earlier, 1.0.0 → 1.1.0 (MINOR: rules added to Principle I and to scope)
- Principle I: Google-free / F-Droid-ready dependencies
- Technical constraints: per-ABI, shrunk release builds; size budget
- Scope: F-Droid is a distribution target; name/UI may change; possible growth into
  money tracking noted
- Templates: no changes needed. Follow-up: docs/ROADMAP.md row marked done
-->
# Mihenk Constitution

Mihenk (working name Limon until 2026-12-13) is an open-source (GPL-3.0), privacy-first, ad-free Android app for tracking personal
savings held in gold, foreign currency and similar assets. It serves people who save outside
their local currency and want to know, honestly, what their savings are worth, without
handing their finances to anyone. Its promise: see your savings in the yardstick you choose,
and nobody else sees them at all. Voice: calm, plain and exact; never hype, never advice.
The product name MUST come from a single source so it can change without code edits.

## Core Principles

### I. Private by Design

- The app MUST NOT have accounts, sign-in, analytics, crash reporting, ads, or remote config.
- All user data (holdings, transactions, goals, settings) MUST stay on the device.
- The only network traffic allowed is fetching public prices from the sources listed in the
  source registry. Requests MUST carry no user data: no holdings, no identifiers, no device
  information beyond what HTTP itself requires.
- All network calls MUST go through one module (the source registry). A lint rule MUST
  forbid `fetch` and other network APIs anywhere else.
- Dependencies MUST be GPL-3.0 compatible free software. Paid, closed-source or tracking
  SDKs are forbidden.
- The app MUST stay Google-free so it can be published on F-Droid: no Google Play
  Services, Firebase, Play Core or other proprietary libraries, not even transitively.
  Every new dependency MUST be checked for this, and for its effect on APK size, before
  it is added.

Rationale: a finance app sees the most private numbers a person has. "We don't collect
anything" must be checkable in the code, not just claimed, and F-Droid's review checks
it independently.

### II. Honest Numbers (NON-NEGOTIABLE)

- Every displayed price MUST be traceable to a source and a fetch time, both visible to the
  user.
- A price older than its freshness limit MUST be marked as stale. The app MUST NOT present
  an old price as current.
- The app MUST work offline with the last known prices, saying so.
- Historical prices (for past-dated transactions and returns) follow the same rule: each
  has a source. A feature that needs historical prices no free, reliable source provides
  MUST NOT ship; prices are never guessed or filled in by hand. A value derived from
  sourced data (for example a monthly gold price times a dollar rate) is allowed when it
  is labelled approximate and names its inputs.
- Transactions are the single source of truth. Holdings, totals and returns MUST be derived
  from them, never stored separately.
- Money and quantity math MUST NOT use binary floating point for stored values. Rounding
  happens only at display time.
- The app MUST NOT give investment advice, predictions or buy/sell suggestions.

Rationale: a wrong number in a savings app is worse than no number. Users must be able to
trust, and verify, everything on screen.

### III. Your Yardstick

- The user chooses a measurement unit (for example TRY, USD, EUR or gram gold). Totals,
  changes and returns MUST be shown in that unit.
- Changing the unit MUST change every value on screen consistently; no screen may silently
  fall back to another unit.
- Returns MUST be computed from what was paid, converted at the prices of the purchase
  date, against today's value in the same unit.
- Real (inflation-adjusted) returns MUST name the index and period used. Inflation data
  MAY ship inside the app and be updated with releases, so it needs no network request.

Rationale: in a high-inflation economy, a gain in the local currency can be a loss in real
terms. Showing that difference is the reason this app exists.

### IV. Goals in Their Own Unit

- The user MAY set savings goals with a target amount in any supported unit (for example
  "20 quarter gold coins" or "5,000 EUR").
- Progress MUST be measured in the goal's own unit, not converted to the local currency.

Rationale: people save for things priced in gold or foreign currency; progress should be
counted the same way.

### V. Fewer, Finished Features

- Every feature MUST serve the core promise: honest, private tracking of personal savings.
- A feature ships complete (states, errors, empty states, offline, i18n, accessibility) or
  not at all.
- Ideas outside the current version's scope are recorded for a later version and MUST NOT
  enter the code.

Rationale: a small app that is fully finished beats a large one that is half finished.

### VI. Original, Beautiful Interface, No AI Slop

- The app MUST have its own visual language, defined in `DESIGN.md` before UI work begins.
  It MAY build on Material 3 structure, but MUST NOT look like an unstyled component
  library.
- Numbers are the content: figures MUST use tabular digits and a clear typographic
  hierarchy.
- Forbidden patterns:
  - purple/blue gradients
  - glassmorphism
  - cards nested in cards
  - stock library icons used as-is
  - decorative emoji
  - placeholder copy
  - charts that do not answer a question
- All colors, spacing and typography MUST come from theme tokens. No hard-coded values.
- Light and dark themes MUST both be supported and MUST follow the system setting.

Rationale: this is a portfolio piece, and most FOSS finance apps look unfinished. Being
the beautiful one is a feature.

### VII. Accessible and Bilingual

- Turkish and English MUST be fully supported, defaulting to the device language.
- All user-facing strings MUST come from i18n resources. Numbers, currencies and dates
  MUST be formatted for the active locale.
- The UI MUST provide:
  - screen-reader labels
  - scaling with system font size
  - WCAG AA contrast
  - touch targets of at least 48dp
- Gains and losses MUST NOT be signalled by color alone.

Rationale: money is for everyone; a figure that cannot be read is not honest either.

### VIII. Focused, Verified Quality

- Business logic MUST have unit tests: money math, unit conversion, returns, goal progress,
  source parsing and fallback.
- Tests stay focused on that logic. Broad UI test suites are not required; the main flows
  of each feature MUST be verified on the Android emulator before merge.
- TypeScript MUST be strict. `any` is forbidden.
- Errors MUST be handled or propagated, never silently swallowed.
- No dead code, no unused dependencies, no speculative abstractions.

Rationale: tests protect the numbers; the emulator protects the experience. Both are
needed, neither should become busywork.

## Product Scope & Technical Constraints

- Platform: Android only, minimum Android 10 (API 29).
- Stack:
  - Expo SDK 56 (prebuild), React Native 0.85, TypeScript, React Navigation, Zustand
  - Storage: on-device SQLite (`expo-sqlite`)
  - Quality: Jest, ESLint + Prettier
- Android builds use JDK 17. Machine-specific paths MUST NOT be committed.
- Release builds MUST shrink code and resources and MUST be produced per ABI. A release
  APK SHOULD stay under 30 MB per ABI; growth beyond that MUST be justified in the plan.
- v1 scope:
  - assets: major foreign currencies and Turkish gold forms (gram, quarter, half, full,
    Republic coin)
  - manual buy/sell transactions with date, quantity and price, including past-dated ones
    ("I bought 10 grams two years ago")
  - holdings and portfolio overview in the chosen yardstick, with allocation and returns
  - price sources with fallback, last-known-price cache, source and time shown
  - savings goals in their own unit
  - JSON export and import of all user data
  - inflation (CPI) based real returns (lowest priority of v1)
  - TR/EN, light/dark themes
- Out of scope for v1:
  - crypto, stocks, funds
  - bank or exchange integrations
  - accounts, cloud sync
  - price alerts, notifications, widgets
  - iOS
  - Play Store distribution
- Distribution target: GitHub Releases first, then F-Droid. Every release MUST remain
  buildable from source for F-Droid.
- Mihenk is also an R&D project; its scope is expected to move. Changing the scope lists is
  a MINOR amendment and only needs the owner's approval. The principles above are the
  part that stays fixed.
  - The name, icon, typeface and interface are not final and MAY change.
  - The app MAY later grow from savings into personal money tracking (monthly budget,
    spending). That needs its own amendment to the promise above, made only once the use
    is clear and it sets the app apart.

## Development Workflow & Quality Gates

- Spec-driven: specify → clarify → plan → tasks → analyze → implement. Code not traceable to
  a spec MUST NOT be merged.
- Branching:
  - `main` is the only long-lived branch. Direct commits to `main` are forbidden.
  - Work happens on short-lived branches: Spec Kit `NNN-feature-name`, or
    `chore/`, `fix/`, `docs/`.
  - Each branch goes push → PR → owner approval → merge to `main` → branch deleted.
- Commits follow Conventional Commits.
- Merge gates, all of which MUST pass:
  - `npm ci`
  - `npx tsc --noEmit`
  - `npm run lint` (zero errors)
  - `npm test`
  - for UI or native changes, the feature's main flows checked on the emulator
- The process is part of the portfolio. `specs/`, this constitution and
  `docs/DECISIONS.md` are kept public, and the README explains the spec-driven workflow.
- Releases:
  - SemVer
  - signed APK on GitHub Releases, with release notes and `CHANGELOG.md`
  - README with screenshots

## Governance

- This constitution supersedes all other project guidance. On conflict it wins;
  `AGENTS.md`, specs and plans MUST be updated to match.
- Amendments require a PR that changes this file, a short rationale, and owner approval.
- Versioning:
  - MAJOR: removing or redefining a principle
  - MINOR: adding a principle or section, or materially expanding one
  - PATCH: wording and clarification
- Every plan MUST pass the Constitution Check. Every PR review MUST confirm compliance.
  Any deviation MUST be justified in the plan's Complexity Tracking.

**Version**: 1.1.2 | **Ratified**: 2026-12-11 | **Last Amended**: 2026-12-12
