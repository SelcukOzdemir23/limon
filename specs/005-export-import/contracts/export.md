# Contract: Export file and import checks

Pure functions in `src/features/backup/format.ts` and `text.ts`; tested in
`backup.test.ts`.

| # | Case | Expected |
|---|---|---|
| 1 | `parse(serialize(b))` | `{ ok: true, backup: b }`, every integer equal |
| 2 | Serialized text | starts with `format`, then `version: 1` |
| 3 | Empty app | round-trips with empty lists |
| 4 | `fileName('2026-12-12')` | `limon-2026-12-12.json` |
| 5 | Not JSON | `notJson` |
| 6 | JSON without our format | `notLimon` |
| 7 | `version: 2` | `newer` |
| 8 | Unknown asset in transaction 1 | `invalid`, transactions, at 1 |
| 9 | Price not a positive whole kuruş integer | refused |
| 10 | Sale larger than holding on its date | `sale` with asset and date |
| 11 | Duplicate transaction id / day record | `invalid` at the second one |
| 12 | Goal name over 60, month 13, unknown yardstick | refused |
| 13 | `2026-02-29` | not a date; `2024-02-29` is |
| 14 | Error text | names the list and place, ends "Nothing changed", TR and EN |
| 15 | Sale error text | names the asset and the date in the locale's format |

## UI

- Settings → Your data: body sentence, Export data and Import data (tonal).
- Outcome line under the buttons, polite live region; problems in `loss` colour.
- Confirmation sheet: "This file is from {date} and holds {counts}." / "They will replace
  the {counts} on this phone. This cannot be undone." / hint to export first; Replace
  (destructive) and Cancel.
