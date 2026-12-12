# Tasks: Onboarding

## Phase 1: Foundational

- [X] T001 [P] `decide`, `useOnboarding` with the `onboarded` setting (data-model.md Introduction seen) in src/features/onboarding/store.ts
- [X] T002 [P] intro.* strings in src/shared/i18n/tr.ts and src/shared/i18n/en.ts
- [X] T003 Contract cases 1–3 in src/features/onboarding/onboarding.test.ts

## Phase 2: User Story 1 — Understand the app on first open (P1)

- [X] T004 [US1] Three steps with language and yardstick choices, Skip, Next, back in src/features/onboarding/components/Onboarding.tsx
- [X] T005 [US1] Splash waits for the decision; render instead of the navigator in src/App.tsx

## Phase 3: User Story 2 — Bring my data at once (P2)

- [X] T006 [US2] Import on step 3 with reasons, no confirmation, finish on success in src/features/onboarding/components/Onboarding.tsx

## Phase 4: Polish

- [X] T007 Gates: tsc, lint, jest, prettier
- [X] T008 Emulator walkthrough in specs/006-onboarding/checklists/device-validation.md
- [X] T009 Fix found during validation: lost file dialogs after a screen rebuild (DECISIONS D12) in src/features/backup/picker.ts
- [X] T010 ROADMAP, AGENTS structure
