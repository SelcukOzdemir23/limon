# Feature Specification: Export and Import

**Feature Branch**: `005-export-import`

**Created**: 2026-12-12

**Status**: Draft

## Clarifications

### Session 2026-12-12

The owner asked for this round to run without questions; these were decided in the
spirit of the constitution and are open to change.

- Q: Does import add to the current data or replace it? → A: It replaces it, after a
  confirmation that names what will be replaced. Merging would create duplicates with no
  safe way to tell them apart.
- Q: What does a file contain? → A: Everything the user made: transactions, goals, the
  yardstick and language choices, and the app's own daily price records. Downloaded
  public prices and history are left out; they are fetched again.
- Q: Where does the file go? → A: Wherever the user picks in Android's own file dialog
  (phone storage, SD card, a cloud folder app they installed). The app uploads nothing.

**Input**: User description: "JSON export and import of all user data" (constitution v1
scope; roadmap).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Keep a copy of my data (Priority: P1)

A person has two years of purchases in the app. Before changing phones they open
Settings, tap "Export data", choose a folder, and a file named `limon-2026-12-12.json`
appears there. They can open it and read their purchases.

**Why this priority**: The app keeps everything on the phone and has no account; without
an export, a lost phone loses the record. This is the safety net.

**Independent Test**: Export with data present; check that the file exists where chosen
and lists every transaction and goal with the same numbers the app shows.

**Acceptance Scenarios**:

1. **Given** Settings, **When** the user taps Export data and picks a folder, **Then** a
   JSON file with today's date in its name is written there and the app says how many
   transactions and goals it holds.
2. **Given** the user cancels the folder dialog, **Then** nothing is written and nothing
   is said beyond returning to Settings.
3. **Given** writing fails (full storage, folder gone), **Then** the app says the file
   could not be written; app data is untouched.

---

### User Story 2 - Bring my data back (Priority: P1)

On the new phone they install the app, open Settings, tap "Import data", pick the file,
and see "This file has 412 transactions and 3 goals from 12.12.2026. They will replace
the 0 transactions and 0 goals on this phone." They confirm; the Overview shows their
savings as before.

**Why this priority**: An export that cannot be read back is not a backup.

**Independent Test**: Export, delete some data, import the file, and check every figure
matches the state at export.

**Acceptance Scenarios**:

1. **Given** a valid file, **When** the user picks it, **Then** a confirmation shows what
   the file holds, its date, and what on the phone will be replaced.
2. **Given** the user confirms, **Then** all transactions, goals, daily records and the
   two choices are replaced in one step, and every screen shows the imported data.
3. **Given** the user cancels the confirmation, **Then** nothing changes.
4. **Given** a file that is not a Limon export, is from a newer format, or contains an
   invalid entry (unknown asset, a sale larger than the quantity held on its date, a
   broken number), **Then** the app names the problem in plain words and changes
   nothing.

---

### Edge Cases

- **Empty app**: export still works and writes a file with no transactions or goals.
- **Import over existing data**: the confirmation says plainly that the current data will
  be replaced and suggests exporting it first.
- **Interrupted import**: replacing happens in one database transaction; if it fails
  half-way, nothing changes.
- **Older file from this format version**: read as is. A file with a higher version than
  the app knows is refused with "made by a newer version of the app".
- **Large files**: 500 transactions export and import in under 2 seconds.
- **Undo after import**: not offered; the confirmation and the suggestion to export
  first stand in for it.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Settings MUST offer Export data and Import data in a "Your data" section,
  with one sentence saying the file stays where the user puts it.
- **FR-002**: Export MUST write one JSON file named `limon-YYYY-MM-DD.json` to a folder the
  user picks in the system dialog; the app MUST NOT send it anywhere.
- **FR-003**: The file MUST contain a format name and version, the export time, every
  transaction, every goal, the yardstick and language choices and the daily price
  records; money and quantities MUST be the exact integers the app stores.
- **FR-004**: Import MUST read a file the user picks, check all of it before changing
  anything, and show a confirmation with the counts and date of the file and the counts
  it will replace.
- **FR-005**: A confirmed import MUST replace all user data in one step; a failed or
  cancelled import MUST leave the data unchanged.
- **FR-006**: Import MUST refuse a file whose ledger breaks the sale rule (a sale larger
  than the holding on its date), whose entries name unknown assets, or whose numbers are
  not valid, and say why in plain words.
- **FR-007**: After an import every screen MUST show the imported data without a restart.
- **FR-008**: All new text MUST be in Turkish and English, readable by a screen reader,
  and hold at the largest font.
- **FR-009**: No new Android permission; the system file dialog grants access to the one
  file or folder the user picks.

### Key Entities

- **Export file**: format `limon-export`, version 1, exported at, transactions, goals,
  settings (yardstick, language), daily records.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Export then import on a fresh install reproduces every figure on Overview,
  asset detail and Goals exactly, in 100% of checks.
- **SC-002**: Export and import of 500 transactions each finish in under 2 seconds.
- **SC-003**: Any invalid file is refused with a reason and no change to the data.
- **SC-004**: The release APK grows by less than 100 KB and asks for no new permission.

## Assumptions

- One format version (1) for now; later versions read older ones.
- The file is plain JSON, readable by people; it is not encrypted. The confirmation and
  README say so, so the user can store it carefully.
- Prices and history are not exported because they are public and re-downloadable.
