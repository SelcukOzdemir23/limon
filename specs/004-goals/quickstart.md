# Quickstart: Goals in Their Own Unit

Prerequisites, gates and build steps are those of
[001's quickstart](../001-foundation-prices/quickstart.md). Start from the 003 test data
(500 transactions) unless a row says otherwise; checks marked (release) use a release APK.

## Emulator checks

| # | Scenario | Expected |
|---|---|---|
| 1 | Goals tab, no goals | One sentence and "Add your first goal" (FR-001) |
| 2 | Add "Ev", quarter, 30 | Block: Ev, "held / 30 çeyrek" equal to Overview's quarter quantity, gold track, "… çeyrek kaldı" (US1, SC-002) |
| 3 | Add a quarter purchase, return to Goals | Held +1 with no refresh (FR-006, SC-003) |
| 4 | Second goal on quarter with a target below held | Both count the whole holding; the second reads reached or over (FR-013) |
| 5 | Goal in an asset never held (GBP after selling all, or a fresh asset) | "0 / target", empty track (US1-5) |
| 6 | Sell down below a reached goal | Shows what is left again (US2-3) |
| 7 | Edit name, target, month; remove the month | Block follows each change (US3) |
| 8 | Delete a goal, then Undo | Gone, then back; transactions untouched (FR-007) |
| 9 | Invalid input: empty name, 0, "12,5" quarters | Message under the field (FR-010) |
| 10 | Switch yardstick to gr, open Goals | Goal figures unchanged, in their own units (US1-4) |
| 11 | Restart the app (release), airplane mode | Goals as left, tab opens fast (FR-008, FR-012, SC-004) |
| 12 | TR ↔ EN, dark, largest font, TalkBack | Plurals right in EN; block read as one sentence; layout holds (FR-011) |
| 13 | Release APK size per ABI | Within 0.2 MB of 003 |
