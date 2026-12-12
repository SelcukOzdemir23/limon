# Implementation Plan: Export and Import

**Branch**: `005-export-import` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/005-export-import/spec.md`

## Summary

Settings gains a "Your data" section. Export reads every transaction, goal, the two
choices and the daily price records from SQLite, writes them as indented JSON
(`limon-export`, version 1) and saves the file in a folder the user picks in Android's
own dialog (Storage Access Framework). Import opens the system file picker, reads the
file, checks all of it with one pure function (format, version, every row, the sale
rule), shows a confirmation with counts and dates, then replaces all user data in one
SQLite transaction and reloads every store. No network, no permission.

## Technical Context

**Language/Version**: TypeScript 6 (strict), React 19.2, React Native 0.85 (Hermes)

**Primary Dependencies**: unchanged, plus `expo-file-system` as a direct dependency. It
was already in the APK as a dependency of `expo`; listing it makes the import explicit
(research R1). MIT licence, no Google services.

**Storage**: on-device SQLite; no migration. The file lives wherever the user saves it.

**Testing**: Jest for contracts/export.md (round trip, refusals, error text); emulator
walkthrough (quickstart.md)

**Target Platform**: Android 10+ (API 29), per-ABI release APKs

**Project Type**: mobile app

**Performance Goals**: export and import of 500 transactions under 2 s each (SC-002)

**Constraints**: offline; no new Android permission (FR-009); integers kept exact;
tokens only for style; APK growth under 100 KB (SC-004)

**Scale/Scope**: one feature folder (format, text, repository, actions, one component),
~30 strings per language, 15 test cases

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | How this plan complies |
|---|---|
| I. Private by Design | No network: the file goes only to the folder the user picks through the system dialog; nothing is uploaded. `http.ts` stays the only network file |
| II. Honest Numbers | Money and quantities are written and read as the exact integers stored (Minor4, scaled); nothing is rounded or converted. A file that breaks the sale rule is refused |
| III. Your Yardstick | The choice travels with the data; nothing is converted |
| IV. Goals in Their Own Unit | Goals are copied as stored, in their own unit |
| V. Fewer, Finished | Export, import, cancel, invalid file, newer version, empty app, failed write; replace only (no merge), no cloud, no schedule |
| VI. Original Interface | One section with two tonal buttons and the existing bottom sheet; Replace uses the destructive button |
| VII. Accessible, Bilingual | TR/EN strings with English plurals; outcome line is a polite live region; buttons wrap at large font |
| VIII. Focused Quality | 15 unit tests on the pure parser and texts; the file layer stays thin |

**Result**: PASS (before and after Phase 1 design).

## Project Structure

### Documentation (this feature)

```text
specs/005-export-import/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/export.md
├── quickstart.md
├── tasks.md
└── checklists/
    ├── requirements.md
    └── device-validation.md
```

### Source Code

```text
src/features/backup/
├── format.ts          # Backup type, serialize, parse (pure; all checks)
├── text.ts            # errorText, countsText
├── repository.ts      # readBackup, replaceAll (one SQLite transaction)
├── actions.ts         # exportData, pickImport, applyImport (system dialogs, store reload)
├── backup.test.ts
└── components/BackupSection.tsx
src/screens/SettingsScreen.tsx   # adds the section
src/shared/i18n/{tr,en}.ts       # backup.* strings
```

**Structure Decision**: a new feature folder like `goals/`; it reads through the existing
repositories and writes in its own transaction so the replace is atomic.

## Complexity Tracking

None.
