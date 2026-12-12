# Contract: Onboarding

| # | `decide(seen, rows)` | Expected |
|---|---|---|
| 1 | not seen, 0 rows | `show` |
| 2 | not seen, rows > 0 | `markSeen` |
| 3 | seen, any rows | `skip` |

## UI

- Label "Adım n / 3" (`label`, `inkDim`), heading (`headline`, header role), body.
- Step 1: language segmented control. Step 2: `YardstickSwitch`, then "change later".
  Step 3: import sentence, tonal "Yedeği içe aktar", reason on refusal (`loss`, polite).
- Footer: primary Devam / Başla; quiet Geç on steps 1–2.
- System back: previous step; on step 1, leaves the app.
