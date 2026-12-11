# Contract: Source adapter

Every price source is one adapter in `src/features/prices/sources/`. Adapters never call
the network themselves: they get the response text from `http.ts`, the only module that
may do network I/O (research R5).

```ts
type AssetId =
  | 'USD' | 'EUR' | 'GBP'
  | 'GOLD_GRAM' | 'GOLD_QUARTER' | 'GOLD_HALF' | 'GOLD_FULL' | 'GOLD_REPUBLIC';

type RawQuote = {
  asset: AssetId;
  bid: number;          // Minor4 integer
  ask: number;          // Minor4 integer
  sourceTime: number | null; // epoch ms
};

type SourceAdapter = {
  id: 'truncgil' | 'altinkaynak' | 'tcmb';
  name: string;
  website: string;
  assets: readonly AssetId[];
  urls: readonly string[];               // fixed; fetched as GET
  parse(bodies: readonly string[]): RawQuote[]; // throws ParseError on bad shape
};
```

Rules:
- `parse` is pure: same text in, same quotes out. It returns only assets it found; a
  missing asset is not an error.
- `parse` never returns a float price: numbers are converted from their source text
  (research R4).
- Source times are read as Europe/Istanbul local time.
- An adapter has a unit test against its fixture in [fixtures/](fixtures/):

| Adapter | Fixture | Expected (gram bid / USD bid) |
|---|---|---|
| truncgil | `truncgil-v4.json` | 61,212,400 / 511,982 |
| altinkaynak | `altinkaynak-gold.json`, `altinkaynak-currency.json` | 61,250,000 / 511,070 |
| tcmb | `tcmb-today.xml` | n/a / 510,188 |

## Fallback contract (`refresh`)

Input: adapters, last cached quotes, now. Output: the quotes to cache and each source's
status. For each asset, in its source order, the first quote that passes validation
(data-model.md) wins. Tested with fake bodies: source 1 down, source 1 returning an
invalid price for one asset, all down.
