# Research: Export and Import

## R1. Where the file goes

**Decision**: Android's Storage Access Framework through `expo-file-system`:
`Directory.pickDirectoryAsync()` then `createFile(name, 'application/json')` and
`write(text)`; import with `File.pickFileAsync({ mimeTypes })` and `text()`.

**Rationale**: the system dialog grants access to the one folder or file the user picks,
so no storage permission is needed (FR-009). It reaches phone storage, SD cards and any
document provider the user has installed, without the app knowing about them.
`expo-file-system` is already compiled into the APK as a dependency of `expo`, so it
adds no size. Its manifest asks for storage permissions; `blockedPermissions` in
`app.config.ts` already removes them.

**Alternatives considered**: the share sheet (`expo-sharing`), a new package and an
easy way to hand the file to a messaging app by mistake; `expo-document-picker`, also a
new package, and only covers import.

## R2. Cancelling the dialogs

**Decision**: a cancelled folder dialog rejects with the module's
`PickerCancelledException`; a cancelled file dialog returns `{ canceled: true }`. Both
end quietly with no message (spec US1-2).

## R3. Replace, not merge

**Decision**: a confirmed import deletes transactions, goals and daily records and
writes the file's rows with their ids, in one exclusive transaction, then sets the two
choices. Cached quotes and history stay: they are public and not the user's.

**Rationale**: rows carry no identity outside this phone, so a merge cannot tell a
duplicate from a second identical purchase. Keeping ids keeps the ledger's tie-break
order and the goal order exact (SC-001).

## R4. Checking before changing

**Decision**: one pure `parse(text)` reads JSON, checks format and version, every field
of every row with the same rules as the database checks (002/003/004 data models),
duplicate ids and day records, and then folds each asset's ledger to apply the sale
rule. The first problem is returned with its list and 1-based place.

**Rationale**: nothing is written until the whole file passes (FR-004, FR-006); the
same rules the app enforces on entry hold for a file, which may have been edited by
hand.

## R5. Versioning

**Decision**: `version: 1`. A higher version is refused as "made by a newer version";
a later app keeps reading version 1.

## R6. After the import

**Decision**: drop any pending undo in the ledger and goals, then reload the ledger,
goals, yardstick and language stores from the database, so every screen follows without
a restart (FR-007).
