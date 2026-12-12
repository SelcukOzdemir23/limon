# Limon

See your savings in your own measure. An Android app for tracking gold and foreign
currency savings, with no account and no data collection. Free software under GPL-3.0.

> In development. Record what you bought and sold of the US dollar, euro, British pound
> and Turkish gold (gram, quarter, half, full, Republic coin), including purchases from
> years ago at the price you paid, and see what it is worth today at live dealer prices.
> Measure it all in Turkish lira, US dollars, euros or grams of gold: each purchase is
> converted at the price of its own date, so a gain in lira that is a loss in gold says
> so. Set goals in what you save ("20 quarters for a house", "5,000 EUR for a trip"),
> counted from what you hold, never converted to lira. Export everything to a JSON file
> you keep wherever you like, and import it on a new phone. The rest is on the
> [roadmap](docs/ROADMAP.md).

## Privacy

None of your data leaves the phone. The internet is used only to download public
prices; the app sends nothing about you. No accounts, no analytics, no ads. The only
Android permission is `INTERNET`, and one file in the code may use the network
([`src/features/prices/http.ts`](src/features/prices/http.ts)); the linter rejects
network access anywhere else. An export goes only to the folder you pick in Android's
own file dialog; the file is plain JSON and not encrypted, so keep it carefully.

## Prices

| Source | Covers | Role |
|---|---|---|
| [Truncgil Finans](https://finans.truncgil.com) | currencies and gold | first choice |
| [Altınkaynak](https://www.altinkaynak.com) | currencies and gold | fallback |
| [TCMB](https://www.tcmb.gov.tr) | currencies | last fallback |

Price history for other yardsticks, each downloaded in one request that is the same for
every user (so it reveals nothing about your purchases):

| Source | Covers |
|---|---|
| [Frankfurter](https://frankfurter.dev) (ECB reference rates) | daily euro and dollar in lira since 2005 |
| [datasets/gold-prices](https://github.com/datasets/gold-prices) (World Bank) | monthly world gold price |

Gold bought before the app kept its own daily record is converted with the month's
world gold price and dollar rate, and every such figure is marked approximate.

Holdings are valued at the dealer buying price, the price you would get if you sold
today. Every price shows its source and when it was fetched. Prices older than an hour are
marked, and the last prices stay available offline.

## How it is built

Expo (prebuild) + React Native + TypeScript, developed spec-first with
[GitHub Spec Kit](https://github.com/github/spec-kit):

- [`.specify/memory/constitution.md`](.specify/memory/constitution.md): the principles
- [`DESIGN.md`](DESIGN.md): the visual language
- [`specs/`](specs/): one folder per feature with its spec, plan and tasks
- [`docs/DECISIONS.md`](docs/DECISIONS.md): choices and their reasons

## Build

Needs Node 22+, JDK 17 and the Android SDK.

```bash
npm ci
npx tsc --noEmit && npm run lint && npm test
npx expo prebuild --platform android --clean
npx expo run:android

# release APK for one ABI (about 26 MB)
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

## License

[GPL-3.0](LICENSE)
