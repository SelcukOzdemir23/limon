# Research: Foundation and Live Prices

Probed on 2026-12-11 from a desktop connection. Trimmed real responses are kept in
[contracts/fixtures/](contracts/fixtures/) and are the parser test inputs.

## R1. Price sources

**Decision:** three sources, tried in this order per asset:

| # | Source | Endpoint | Covers | Prices |
|---|---|---|---|---|
| 1 | Truncgil Finans | `https://finans.truncgil.com/v4/today.json` | USD, EUR, GBP, gram, quarter, half, full, Republic | `Buying` / `Selling` as JSON numbers; one `Update_Date` (`YYYY-MM-DD HH:mm:ss`, Istanbul time) |
| 2 | Altınkaynak | `https://static.altinkaynak.com/public/Gold` and `/public/Currency` | the same eight | `Alis` / `Satis` as Turkish-formatted strings (`"6.125"`, `"51,107"`); `GuncellenmeZamani` (`DD.MM.YYYY HH:mm:ss`) per row |
| 3 | TCMB (Central Bank) | `https://www.tcmb.gov.tr/kurlar/today.xml` | USD, EUR, GBP only | `ForexBuying` / `ForexSelling`; one bulletin per business day, around 15:30 |

Asset codes:

| Asset | Truncgil | Altınkaynak | TCMB |
|---|---|---|---|
| USD, EUR, GBP | `USD`, `EUR`, `GBP` | `USD`, `EUR`, `GBP` | `Kod="USD"`, … |
| Gram gold (24k) | `GRA` | `GA` | |
| Quarter | `CEYREKALTIN` | `C` | |
| Half | `YARIMALTIN` | `Y` | |
| Full | `TAMALTIN` | `T` ("Teklik") | |
| Republic coin | `CUMHURIYETALTINI` | `PA` ("Ata Cumhuriyet") | |

**Rationale:**
- Truncgil describes itself as a free financial data provider, needs no key, covers every
  v1 asset in one request and gives bid and ask as numbers.
- Altınkaynak is a large Istanbul gold dealer; its public JSON is what its own site and
  app read, needs no key, and its `robots.txt` allows all. It is the only key-less second
  source found for Turkish coin prices.
- TCMB is the official reference for currencies; a third line for FX costs one parser.

**Risks and how the design absorbs them:**
- Neither Truncgil nor Altınkaynak publishes formal API terms. Both are public and
  key-less, we request at most once a minute per device, and the registry makes a source
  one file to replace. Before release, the owner may ask both for permission; noted in
  `docs/DECISIONS.md`.
- Sources differ by dealer spread: on 2026-12-11 Truncgil's gram bid was 6,121.24 ₺,
  Altınkaynak's 6,125 ₺. This is why every price names its source (Principle II), and why
  fallback is per asset, never mixed silently.
- Truncgil rewrites its file every few seconds and serves an empty body while doing so:
  11 of 30 requests on 2026-12-11. The empty body counts as a parse failure and those
  assets fall back to Altınkaynak, as designed. Truncgil also sends
  `Cache-Control: max-age=315360000`, which is why `http.ts` sends `no-cache` (R5).

**Alternatives rejected:**
- `hasanadiguzel.com.tr/api/kurgetir`: only mirrors TCMB currencies, no gold.
- `api.genelpara.com`: endpoint gone (404).
- Harem Altın live feed: no stable public endpoint found.
- CollectAPI, EVDS, metals APIs: need an API key.
- Yahoo Finance: unofficial, its terms forbid this use.

## R2. Historical prices (for later features)

Not used in 001; recorded because the constitution makes features depend on it.

- **Currencies, daily: found.** TCMB keeps every bulletin since 1996 at
  `https://www.tcmb.gov.tr/kurlar/YYYYMM/DDMMYYYY.xml` (same format as today's, bid and
  ask). Frankfurter (`api.frankfurter.dev`, ECB data, key-less, open source) gives a
  mid rate for TRY since 2005.
- **Gold in lira, daily: not found** as a free, key-less, permitted source.
- **Gold, monthly: found.** The `datasets/gold-prices` data package (GitHub, ODC-PDDL
  public domain, from the World Bank Pink Sheet, updated 2026-12-10) has monthly USD per
  troy ounce up to 2026-11. Gram gold in lira can be derived as
  `USD/oz × USD/TRY ÷ 31.1035`: a spot approximation, without the dealer's premium, and
  only per month.
- **From install onward:** the app can keep one price per asset per day from its own
  fetches, which gives exact history for later dates.

**Consequence, for the owner to decide when that feature is specified:** returns in the
gold yardstick for purchases dated before install are possible only as a monthly spot
approximation. Under the constitution that is allowed only if it is shown as such; if
that is not acceptable, the feature is limited to purchases after install.

**Owner decision (2026-12-11):** use the monthly approximation and show it as approximate.
When that feature is specified, a PATCH amendment to Principle II states that a value
derived from sourced data (monthly gold × TCMB rate) is allowed if it is labelled
approximate and names its inputs.

Rejected: `freegoldapi.com` (latest point 10 months old, built from Yahoo Finance).

## R3. Stack and versions

**Decision:** Expo SDK 56 (prebuild), React Native 0.85, TypeScript strict, Expo Router
(tabs), Zustand, `expo-sqlite`, `expo-localization`, `expo-font`. Same versions as
LibreWake.

**Rationale:** the constitution names SDK 56, and the owner's machine already builds it
(JDK 17, Gradle). SDK 58 is current on npm; upgrading is a later `chore/` branch, not
part of a feature.

## R4. Money and price representation

**Decision:** a price is an integer count of 1/10,000 lira (`Minor4`), parsed from the
source's text without passing through a float. Truncgil's JSON numbers are read from the
raw text with a decimal-string parser; Altınkaynak's Turkish strings (`.` thousands,
`,` decimals) and TCMB's (`.` decimals) each have a parser. Formatting happens only for
display, with `Intl.NumberFormat` for the active locale.

**Rationale:** Principle II forbids binary floating point for stored values. Four
decimals cover every source's precision (TCMB gives 4). Integers up to 2^53 / 10^4 ≈
9 × 10^11 lira are far above any price.

**Alternative rejected:** a decimal library: one more dependency for what integer
arithmetic already covers in this feature.

## R5. Network isolation (FR-009, FR-010)

**Decision:**
- One module, `src/features/prices/http.ts`, calls `fetch`: GET only, fixed URLs from
  the registry, `credentials: 'omit'`, 8 s timeout via `AbortController`. The only
  header is `Cache-Control: no-cache`: found on the emulator, Android's HTTP cache
  otherwise answers offline requests with an old body, which the app would show as
  freshly fetched.
- ESLint `no-restricted-globals` forbids `fetch`, `XMLHttpRequest`, `WebSocket` and
  `EventSource`, and `no-restricted-imports` forbids HTTP client packages, in every file
  but that one. `npm run lint` is a merge gate, so the build fails on a violation.

## R6. When to fetch (FR-003)

**Decision:** fetch on app start and on return to the foreground (`AppState` → `active`)
if the last attempt is older than 60 s, and on pull-to-refresh (which ignores the 60 s
limit but not an in-flight refresh). No background task.

## R7. Validation (FR-005)

**Decision:** a quote is rejected when bid or ask is missing or not positive, when bid >
ask, or when the bid differs from that asset's last accepted bid by more than 20%. A
rejected quote counts as a failure of that source for that asset, so the next source is
tried.

## R8. Cache (FR-006)

**Decision:** `expo-sqlite`, one table `quote_cache` keyed by asset, holding the last
accepted quote (source, bid, ask, fetched-at, source time), plus `source_status` per
source (last success, last error). A `PRAGMA user_version` migration list starts here;
transactions will join it later.

**Alternative rejected:** AsyncStorage: fine for this feature alone, but the constitution
names SQLite and later features need it; two stores would be one too many.

## R9. Fonts

**Decision:** `@expo-google-fonts/geist` (MIT code, OFL-1.1 fonts): Regular, Medium,
SemiBold, loaded with `expo-font`. Figures use `fontVariant: ['tabular-nums']`. If an
Android build does not apply Geist's `tnum` feature, figures switch to Geist Mono: to be
checked on the emulator in the first UI task.

## R10. i18n

**Decision:** a small typed dictionary per locale (`tr.ts`, `en.ts`) with the same keys,
chosen by `expo-localization`, as in LibreWake. Relative ages ("3 saat önce") use
`Intl.RelativeTimeFormat`. No i18n library: the needs are small.
