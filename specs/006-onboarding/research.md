# Research: Onboarding

## R1. Where it lives

**Decision**: `App` renders `<Onboarding />` instead of `NavigationContainer` while
`useOnboarding.showing` is true; finishing flips it and the navigator mounts on
Overview.

**Rationale**: no navigation route to guard or reset, and back on step 1 leaves the
app as a first screen should. Alternatives: a stack screen with `navigation.reset`
(more moving parts for a screen seen once).

## R2. Who sees it

**Decision**: `decide(seen, rows)`: shown only when the `onboarded` setting is missing
and there are no transactions and no goals; with data it is written as seen silently.

**Rationale**: people updating from 005 must not meet an introduction over their data
(SC-002). One query at start, alongside the other loads behind the splash.

## R3. Importing from step 3

**Decision**: reuse `pickImport` and `applyImport`; skip the confirmation because the
phone is empty by R2.

## R4. Screen rebuilds

**Finding**: when Android rebuilds the activity (font or display size change) the
React tree restarts, so the introduction starts again at step 1 with the choices kept.
The same rebuild exposed an Expo bug that loses the file dialogs; see DECISIONS D12.
