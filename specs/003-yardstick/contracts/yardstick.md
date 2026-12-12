# Contract: Yardstick Functions

Pure functions, unit tested (constitution VIII). Money in Minor4, quantities scaled as
in 002, all results exact fractions. File names are in the plan.

## History parsing (`prices/sources/history/`)

```ts
parseFrankfurter(body: string): FxDay[]        // { date, eurTry: Minor4, eurUsd: Minor4 }[]
parseGoldMonthly(body: string): GoldMonth[]    // { month, usdPerOunce: Minor4 }[]
```

Read numbers from text, never through floats; throw `ParseError` on an unexpected shape,
a non-positive number, or dates out of order.

| # | Case | Expected |
|---|---|---|
| 1 | fixture of 3 days | 3 days, `eurTry` 1.8362 → `18362` |
| 2 | body without `rates` | ParseError |
| 3 | gold CSV with header and 3 months | 3 months; months before 2005 dropped |
| 4 | gold row `2026-11,abc` | ParseError |

## Rates (`yardstick/rates.ts`)

```ts
buildHistory(fx: FxDay[], gold: GoldMonth[], fetchedOn: string, records: DailyRecord[]): History
rateOn(history: History, unit: Exclude<YardstickId, 'TRY'>, date: string): Rate
todayRate(quote: Quote): Fraction             // (bid + ask) / 2
```

| # | Case | Expected |
|---|---|---|
| 5 | USD on an ECB day before `fetchedOn` | `published`, `eurTry / eurUsd` of that day |
| 6 | USD on a Saturday | `published`, Friday's rate |
| 7 | USD on `fetchedOn`, record exists | `record`, `bidPlusAsk / 2` |
| 8 | USD on `fetchedOn`, no record | missing `notYet` |
| 9 | EUR on 2004-06-01 | missing `beforeData` |
| 10 | gram gold, record on that date | `record` |
| 11 | gram gold, no record, month in data | `approximate`, `usdPerOunce × (mean eurTry ÷ mean eurUsd over the month) ÷ 31.1035` |
| 12 | gram gold, month not in data | missing `notYet` |

## Yardstick fold and holding (`yardstick/convert.ts`)

```ts
foldIn(asset, txs, amountOf: (tx) => Fraction | Missing): YardstickPosition
yardstickHolding(holding: Holding, position: YardstickPosition, unit, unitQuote): YardstickHolding
yardstickSummary(holdings: YardstickHolding[], liraSummary: Summary): YardstickSummary
```

| # | Case | Expected |
|---|---|---|
| 13 | two USD-yardstick buys at different rates | cost = Σ paid ÷ rate; matches hand calculation |
| 14 | buy, then sell half | cost halves; realised = proceeds ÷ sale-date rate − removed cost |
| 15 | one approximate rate among published | `kind` approximate |
| 16 | one missing rate | cost missing with that reason; value still present |
| 17 | 10 g gram gold held, unit gram gold | value exactly 10 |
| 18 | lira fold through `foldIn` with lira amounts | equals 002 `fold` for the same ledger |

## Contrast (`yardstick/contrast.ts`)

```ts
contrast(lira: Summary, yard: YardstickSummary): { lira: Fraction; yard: Fraction } | null
```

| # | Case | Expected |
|---|---|---|
| 19 | lira +41 %, gold −3 % | both percents |
| 20 | both up | null |
| 21 | one zero, or a holding missing cost | null |
