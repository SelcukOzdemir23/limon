# Data Model: Onboarding

## Introduction seen

`settings` row, key `onboarded`, value `1`. Written when the user finishes, skips or
imports, or silently at start when data already exists. Never removed. It is not part
of the 005 export file, so an import on a new phone does not carry it; the import from
step 3 writes it.
