# Device Validation: Swipe to Edit or Delete

**Date**: 2026-12-12 · **Build**: release APK, x86_64, emulator `kalkkil_test` (en-US)

| # | quickstart step | Result |
|---|---|---|
| 1 | Hold a drag | Pass: block follows the finger, "Delete" in loss colour on tint behind; short release springs back, nothing changes |
| 2 | Delete a goal | Pass: "Ev" slides out, "Goal deleted." with Undo; Undo restores it in place |
| 3 | Edit a goal | Pass: right swipe opens "Edit goal" |
| 4 | Vertical scrolls | Pass: six scrolls on Goals and ~25 on the USD page, no row moved sideways |
| 5 | Refused delete | Pass after a fix: "This would leave the sale on 01/17/2023 short: you would hold 0 USD and it sells 0.5 USD." First build showed it above the list, off screen; now in the bottom bar |
| 6 | Permitted delete | Pass: 02/02/2023 purchase deleted, "Transaction deleted." with Undo; Undo restores it |
| 7 | Edit a transaction | Pass: right swipe opens "Edit transaction" |
| — | Screen reader action | Not run on the device; the Delete action is set on both rows in code |
| — | Reduce motion | Not run on the device; snaps without timing when the setting is on |
| — | Size | x86_64 APK +9 KB against 006 (19,240,751 bytes) (SC-003) |
