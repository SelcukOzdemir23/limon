# Research: Real Returns Against Inflation

## R1 — Which index, from where

**Decision**: use Eurostat's HICP for Turkey, all items, monthly (`geo=TR`). The data
comes from TurkStat. It is reused under CC BY 4.0.

**Rationale**:
- It is the only monthly Turkish index found that is open, needs no key, has a stable
  documented API, and allows free reuse.
- On 2026-12-12 the 2025=100 series ran to 2026-10.

**Alternatives considered**:
- TCMB EVDS: needs an API key.
- TCMB web tables: HTML only, no stable format.
- FRED `TURCPIALLMINMEI` (OECD): ends 2025-04.
- OECD SDMX: 2015=100 series, which ends 2025-12.
- World Bank: annual only.
- A GitHub copy: none found.

## R2 — Ship it, don't fetch it

**Decision**: bundle the index as `cpi.json` and refresh it with
`scripts/update-cpi.py` before each release.

**Rationale**:
- Constitution III allows bundling it.
- The app makes no new request and stays fully offline (constitution I).
- A month of lag is normal for CPI anyway; the sheet names the last month.

**Alternative**: fetching through the history-source mechanism. Rejected because it
adds a request and a failure state for data that changes once a month.

## R3 — Two series, linked

**Problem**: in 2026 TurkStat and Eurostat rebased to 2025=100 under COICOP 2018. The
2015=100 series stops at 2025-12. In the new series, early values have only 2–3
significant digits (2005-01 is 3.6), so rounding error alone could reach about 1.4%.

**Decision**:
- Keep 2015=100 (`prc_hicp_midx`) for 2005-01 to 2025-12.
- Keep 2025=100 (`prc_hicp_minr`) from 2025-12 on.
- For later months, the app computes `new(m) × old(2025-12) ÷ new(2025-12)`, exactly.

Both series stay exactly as published, so they can be checked against the source.

## R4 — Method

**Decision**: real cost = the average-cost fold over
`liraAmount(tx) × I(last) ÷ I(month(tx))`. Months after the last index month use
factor 1. A month before 2005-01, or one missing inside the range, means no figure.

**Rationale**: this is the same fold as the yardstick's (003 R7), so sales behave
identically. The ratio of monthly averages is the usual simple approach for a savings
app. The figure is marked approximate.

## R5 — Where it shows

**Decision**: lira only.
- Overview: one line under the change row.
- Asset page: one figure.
- Sources list: one entry.

**Rationale**: in other units, "against what" is already answered, and mixing lira
inflation with a dollar yardstick would confuse. It keeps to "fewer, finished".
