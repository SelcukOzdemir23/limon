<div align="center">

<img src="docs/screenshots/icon.png" width="112" alt="Mihenk icon: a touchstone with three gold streaks" />

# Mihenk

**Your savings, in your own measure.**

Track gold and foreign currency savings on Android, without an account and without data
collection. See what they are worth today, and whether they really beat inflation.

[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-151515)](LICENSE)
![Android 10+](https://img.shields.io/badge/Android-10%2B-151515)
![No tracking](https://img.shields.io/badge/tracking-none-151515)
![Languages](https://img.shields.io/badge/languages-T%C3%BCrk%C3%A7e%20%C2%B7%20English-151515)

**[Website](https://selcukozdemir23.github.io/mihenk/)** ·
**[Download](https://github.com/SelcukOzdemir23/mihenk/releases/latest)** ·
[Türkçe site](https://selcukozdemir23.github.io/mihenk/) ·
[English site](https://selcukozdemir23.github.io/mihenk/en/)

</div>

<p align="center">
  <img src="docs/screenshots/overview.png" width="200" alt="Overview: the total in lira over a map of the savings" />
  <img src="docs/screenshots/inflation.png" width="200" alt="How the real return against inflation is worked out" />
  <img src="docs/screenshots/goals-dark.png" width="200" alt="Goals counted in their own unit, dark theme" />
  <img src="docs/screenshots/add.png" width="200" alt="Adding a purchase on one screen" />
</p>

> **Türkçe.** Mihenk, döviz ve altın birikimini takip eden, hesap istemeyen, veri
> toplamayan açık kaynak bir Android uygulaması. Yıllar önceki alımlarını ödediğin
> fiyatla ekle, bugünkü değerini canlı fiyatlarla gör; lira, dolar, euro ya da gram
> altın cinsinden ölç, enflasyona göre gerçekten kazanıp kazanmadığını öğren.
> *Mihenk taşı*, kuyumcunun altını sürtüp gerçek değerini sınadığı taştır.

## What it does

- **A map of your savings.** Record what you bought and sold of the US dollar, euro,
  British pound and Turkish gold (gram, quarter, half, full, Republic coin), including
  purchases from years ago at the price you paid. Today's value at live dealer prices is
  drawn as a map, each holding sized by its share.
- **Your yardstick.** Measure everything in Turkish lira, US dollars, euros or grams of
  gold. Each purchase is converted at the price of its own date, so a gain in lira that is
  a loss in gold says so.
- **Against inflation.** In lira, each purchase is raised by Turkey's consumer price
  index from its month to today. You see whether your savings beat rising prices, with
  the index and the period named.
- **Goals in their own unit.** "20 quarters for a house", "2,000 EUR for a trip": counted
  from what you hold, never converted to lira.
- **Your data stays yours.** Export everything to a plain JSON file in a folder you pick,
  and import it on a new phone.
- Türkçe and English, light and dark themes, large text and TalkBack.

<p align="center">
  <img src="docs/screenshots/overview-dark.png" width="200" alt="Overview, dark theme" />
  <img src="docs/screenshots/yardstick-euro-dark.png" width="200" alt="The same savings measured in euros" />
  <img src="docs/screenshots/asset.png" width="200" alt="An asset page: cost, gain, real return and transactions" />
</p>

## Privacy

None of your data leaves the phone.
- The internet is used only to download public prices, and the app sends nothing about
  you. There are no accounts, no analytics, no ads and no Google services.
- The only Android permission is `INTERNET`.
- Only one file in the code may use the network
  ([`src/features/prices/http.ts`](src/features/prices/http.ts)); the linter rejects
  network access anywhere else.
- An export goes only to the folder you pick in Android's own file dialog. The file is
  plain JSON and is not encrypted, so keep it carefully.

## Where the numbers come from

| Source | Covers | Role |
|---|---|---|
| [Truncgil Finans](https://finans.truncgil.com) | currencies and gold | live prices, first choice |
| [Altınkaynak](https://www.altinkaynak.com) | currencies and gold | live prices, fallback |
| [TCMB](https://www.tcmb.gov.tr) | currencies | live prices, last fallback |
| [Frankfurter](https://frankfurter.dev) (ECB reference rates) | daily euro and dollar in lira since 2005 | price history |
| [datasets/gold-prices](https://github.com/datasets/gold-prices) (World Bank) | monthly world gold price | price history |
| [Eurostat HICP](https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_minr/default/table) (TurkStat data, CC BY 4.0) | Turkey's monthly consumer prices | inflation, shipped with the app |

- Each history source is downloaded in one request that is the same for every user, so
  it reveals nothing about your purchases.
- Holdings are valued at the dealer buying price, the price you would get if you sold
  today.
- Every price shows its source and age, and the last prices stay available offline.
- Figures that rest on monthly data are marked "≈".

## How it is built

Expo (prebuild) · React Native · TypeScript (strict) · SQLite · Zustand · React
Navigation · react-native-svg.

- **Exact money.** Amounts are integers of 1/10,000 lira, parsed straight from the
  source text. Every calculation (average cost, conversions, real returns) uses exact
  BigInt fractions. Rounding happens only on screen.
- **Derived, never stored.** Holdings, totals, returns and goal progress are recomputed
  from the transactions. A sale can never exceed what was held on its date.
- **Spec-first.** Each feature was specified, planned and built with
  [GitHub Spec Kit](https://github.com/github/spec-kit). The constitution, spec, plan,
  tasks and device validation of every feature are in the repository.
- **F-Droid ready.** Every dependency is free software, and there is no Google code
  beyond the Apache-2.0 Material Components. A release APK is about 19 MB per ABI.

```text
src/
  features/
    prices/      live price sources (one adapter each), fallback, cache, the one network file
    ledger/      transactions, exact fractions, average cost, the sale rule
    yardstick/   values, cost and gain in ₺ $ € gr at each purchase date's price
    inflation/   the bundled CPI and the real-return fold
    goals/       goals in their own unit
    overview/    the treemap layout
    backup/      export and import, checked before anything changes
    onboarding/  first run
  screens/  navigation/  shared/ (theme tokens, i18n, money, db, components)
specs/      001–009: spec, plan, tasks and validation for each feature
docs/       DECISIONS.md, ROADMAP.md, RELEASE.md
scripts/    build-icon.py (icon from the theme), update-cpi.py (inflation index)
```

| Document | What it holds |
|---|---|
| [`constitution.md`](.specify/memory/constitution.md) | the principles every feature follows |
| [`DESIGN.md`](DESIGN.md) | the visual language: tokens, components, voice |
| [`docs/DECISIONS.md`](docs/DECISIONS.md) | the choices made and why |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | what is done and what may come |
| [`docs/RELEASE.md`](docs/RELEASE.md) | the release audit and the steps before each release |

## Build

Needs Node 22+, JDK 17 and the Android SDK.

```bash
npm ci
npx tsc --noEmit && npm run lint && npm test
npx expo prebuild --platform android --clean
npx expo run:android                          # debug build, with Metro

# release APK for one ABI
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

Release builds are signed with the owner's key when the build machine has it
([D13](docs/DECISIONS.md)), and with the debug key otherwise.

## License

[GPL-3.0](LICENSE). The Nunito typeface is under the SIL Open Font License.
