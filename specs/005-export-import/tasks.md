# Tasks: Export and Import

**Input**: design documents in `specs/005-export-import/`

**Tests**: unit tests for contracts/export.md (constitution VIII); device steps in
quickstart.md.

## Phase 1: Setup

- [X] T001 Add `expo-file-system` as a direct dependency in package.json (research R1)

## Phase 2: Foundational

- [X] T002 [P] Backup type, `serialize`, `parse` with every field rule from data-model.md (Export file, Transaction, Goal, Daily record) and the sale rule in src/features/backup/format.ts
- [X] T003 [P] `errorText`, `countsText` in src/features/backup/text.ts
- [X] T004 [P] backup.* strings in src/shared/i18n/tr.ts and src/shared/i18n/en.ts
- [X] T005 Contract cases 1–15 in src/features/backup/backup.test.ts

## Phase 3: User Story 1 — Keep a copy of my data (P1)

**Independent test**: quickstart steps 1–2.

- [X] T006 [US1] `readBackup` in src/features/backup/repository.ts
- [X] T007 [US1] `exportData` with folder dialog and cancel in src/features/backup/actions.ts
- [X] T008 [US1] BackupSection (body, buttons, outcome line) in src/features/backup/components/BackupSection.tsx and src/screens/SettingsScreen.tsx

## Phase 4: User Story 2 — Bring my data back (P1)

**Independent test**: quickstart steps 3–6.

- [X] T009 [US2] `replaceAll` in one exclusive transaction in src/features/backup/repository.ts
- [X] T010 [US2] `pickImport`, `applyImport` with store reload in src/features/backup/actions.ts
- [X] T011 [US2] Confirmation sheet with counts and dates in src/features/backup/components/BackupSection.tsx

## Phase 5: Polish

- [X] T012 Gates: `npx tsc --noEmit`, `npm run lint`, `npx jest`, `npx prettier --check .`
- [ ] T013 Emulator walkthrough, record in specs/005-export-import/checklists/device-validation.md
- [ ] T014 README, AGENTS.md structure, docs/ROADMAP.md, docs/DECISIONS.md

## Dependencies

Setup → Foundational → US1 → US2 → Polish. T002–T004 in parallel.
