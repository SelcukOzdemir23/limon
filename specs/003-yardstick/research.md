# Research: Your Yardstick

All unknowns from the plan's Technical Context, resolved. 2026-12-12.

## R1. Daily dollar and euro history: Frankfurter (ECB reference rates)

**Decision:** one request,
`https://api.frankfurter.dev/v1/2005-01-01..?base=EUR&symbols=TRY,USD`, returns every
ECB working day from 2004-12-31 to the latest published day, with EUR→TRY and EUR→USD.
Euro in lira is `TRY`; dollar in lira is `TRY ÷ USD` (exact fraction). The fixed start
date and open end make the request the same for every user (spec FR-012).

**Checked 2026-12-12:** HTTP 200, 230 KB, 5,620 days, last day 2026-12-11, daily (not
sampled) over the whole range. Frankfurter is open source (MIT), key-less, serves ECB
data; already noted in 001 research R2.

**Rationale:** the description named the central bank's per-date bulletins. Those take
one request per date, and the dates are the user's transaction dates, which would leak
to the server (constitution I, spec FR-012). TCMB has no bulk download. The ECB rate is
a single reference rate, which is the midpoint the owner chose (spec Clarifications,
FR-006).

**Alternatives rejected:** TCMB per-date XML (leaks dates; one request per date); TCMB
EVDS (needs an API key, i.e. an account); fetching whole months of TCMB bulletins (about
5,000 requests).

## R2. Monthly gold: datasets/gold-prices

**Decision:** `https://raw.githubusercontent.com/datasets/gold-prices/main/data/monthly.csv`
(`Date,Price`, `YYYY-MM`, USD per troy ounce, monthly average). Only months from
2005-01 are used.

**Checked 2026-12-12:** HTTP 200, 36 KB, 1833-01 to 2026-11. Public domain (ODC-PDDL),
as in 001 research R2.

**Approximation (spec FR-009):** gram gold in lira for month M =
`price(M) × usdTry(M) ÷ 31.1035`, where `usdTry(M)` is the cross of the month's mean
euro rates from R1: mean(EUR→TRY) ÷ mean(EUR→USD) over the ECB days of M. (The mean of
the daily crosses differs by far less than a kuruş per gram and makes every later sum
hundreds of times larger; see R7.) A month counts only when both inputs exist. The
explanation sheet names the month, "World Bank monthly gold price (datasets/gold-prices)"
and "ECB reference rate (Frankfurter)".

## R3. Price on a date (spec FR-008)

`rateOn(unit, date)` returns `{ rate, kind: 'published' | 'record' | 'approximate',
basis }` or `{ missing: 'notYet' | 'beforeData' }`, rate in lira per unit as a fraction:

1. **Published** (dollar, euro): the R1 day equal to `date`, or the nearest earlier one,
   only when `date` is before the local date on which the history was fetched. A date
   on or after that day may still get its own rate, so it is not final.
2. **Record**: the app's own daily record for exactly `date` (R5).
3. **Approximate** (gram gold): R2's month of `date`.
4. Otherwise missing: `beforeData` when `date` is before 2005-01-01 (the first R1 day is
   2004-12-31, kept only as "nearest earlier" for 2005-01-01), else `notYet`.

A purchase made today is therefore valued with today's own record (the dealer midpoint)
until the next history refresh brings the ECB rate for that day, which then wins. The
change is small and each figure always names what it used.

## R4. Today's price of the yardstick

The cached quote (001) of `USD`, `EUR` or `GOLD_GRAM`, midpoint `(bid + ask) / 2`
(spec FR-006), with that quote's source and age and 001's stale rule. Lira needs no
price.

**A holding of the yardstick's own asset** (gram gold in grams, dollars in dollars) is
worth its quantity in that unit, without passing through lira: 10 grams read "10 gr"
(spec edge case). Its cost still converts at the purchase date, so its gain is quantity
minus what the money paid would have bought then. Other holdings: lira value at the bid
(feature 002) divided by today's midpoint.

## R5. The app's own daily record

**Decision:** after every successful price refresh, upsert one row per yardstick asset
(`USD`, `EUR`, `GOLD_GRAM`) for the local calendar date of the fetch (the same calendar
transactions are dated in): `bid + ask` and source. The
last refresh of the day wins. Recorded whatever the chosen yardstick, from the first
start of this version (spec FR-010).

**Rationale:** gram gold has no daily public history; this gives exact days from install
on. A few rows a day (about 1,100 a year) is negligible.

## R6. Storing and refreshing history

**Decision:**
- SQLite migration 3 adds `history_cache` (one row per history source: raw body text,
  fetch time, first and last date) and `daily_records`, plus `settings` (key, value) for
  the yardstick choice.
- The raw body is kept and parsed when needed, only when a unit other than lira is
  chosen. Parsing reads numbers from text with the 001 decimal parser (no floats).
- Each history source is fetched when a unit other than lira is chosen and its cache is
  missing,
  or older than 12 hours (dollar and euro) or 24 hours (gold), on the same occasions as
  the price auto-refresh, and on pull-to-refresh. It runs after the price refresh and
  never blocks today's values (spec FR-013). Fetch errors are kept in memory and shown
  in the sources list; the cache row's fetch time is the last success.
- A new body replaces the old one only if it parses, starts no later than 2005-01-03 and
  ends no more than 10 days before now (dollar and euro) or 70 days (gold). Otherwise the
  old one is kept and the source's status records the error (001 source status).
- `http.ts` stays the only network module; the timeout for these two requests is 20 s
  (230 KB on a slow connection).

**Alternatives rejected:** one SQLite row per day (5,600 inserts at each refresh for no
gain at this size); bundling history in the APK (stale on day one, grows every release;
still would need refreshing).

## R7. Yardstick arithmetic

**Decision:** the 002 fold is generalised: it takes a function giving each transaction's
amount (lira: `quantity × unitPrice`; yardstick: that ÷ `rateOn(unit, tx.date).rate`).
The same average cost rules then apply to yardstick amounts (spec FR-007). The fold
reports the weakest kind used (`approximate` over `record` over `published`) and the
first missing reason, if any. Quantities and the sale rule are unchanged; validation
(`applyChange`) keeps using the lira fold.

All yardstick numbers are exact fractions; rounding happens only at display, at 2
decimals (spec FR-015).

**Keeping exact fractions small.** Hundreds of amounts with different rate denominators
make reduced sums expensive (Euclid on thousand-digit numbers: 140 ms for 500 dollar
buys in V8, several times that in Hermes). So:
- fractions are reduced only while both parts are under 2^128; larger ones stay exact
  but unreduced, and equality compares cross products;
- add and subtract use the smaller denominator when one divides the other;
- after a sale the remaining cost is `cost × (held − sold) ÷ held`, one product;
- realised gain is `proceeds − (paid − remaining cost)`, the same value as summing each
  sale's gain, without one denominator per sale.

Measured over 500 mixed transactions (V8): lira 2 ms, dollars 3 ms, gold 11 ms;
denominators stay under 10,000 bits.

**Totals:** the yardstick total value covers holdings with a current price, as in 002.
The total cost and gain cover holdings whose cost is available; holdings without it are
named and left out (same treatment as 002's missing price). The total is approximate if
any part is.

## R8. Contrast line

Shown when a non-lira unit is selected, no priced holding is left out of the yardstick
gain, and the signs of the lira total gain and the yardstick total gain are +1 and −1 or
−1 and +1 (spec FR-014). Text: "TL'de %41 arttı, gram altında %3 azaldı." /
"Up 41% in lira, down 3% in gold grams.", percents rounded as elsewhere; each direction
carries its glyph and gain or loss color.

## R9. Formatting the units

Lira and the two currencies use `Intl.NumberFormat` currency style for the locale (TRY,
USD, EUR) with 2 decimals; gram gold is the number with 2 decimals followed by "gr"
(TR) or "g" (EN). Approximate figures get a leading "≈" and are read as "approximately"
by screen readers. "Not available yet" and "Not available" are words, never a dash.

## R10. Constitution amendment

PATCH 1.1.1 → 1.1.2, Principle II, after the historical prices bullet: "A value derived
from sourced data (for example a monthly gold price times a dollar rate) is allowed when
it is labelled approximate and names its inputs." Approved by the owner on 2026-12-11
(001 research R2); recorded in this branch.
