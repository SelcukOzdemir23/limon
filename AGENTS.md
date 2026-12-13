# AGENTS.md — Mihenk

Mihenk: hesap istemeyen, veri toplamayan, açık kaynak (GPL-3.0) bir birikim takip uygulaması.
Android. Expo (prebuild) + React Native + TypeScript.

## Kaynak sırası
1. `.specify/memory/constitution.md` — değişmez ilkeler. Çelişkide bu kazanır.
2. `specs/<NNN-özellik>/` — `spec.md` (ne), `plan.md` (nasıl), `tasks.md` (adımlar).
3. `DESIGN.md` — görsel dil ve ses tonu (token'lar, bileşenler, yasaklar).

Spec'te olmayan bir şeyi kodlama. Belirsizlik varsa dur, kullanıcıya sor.

## İş akışı (Spec Kit)
`/speckit-specify` → `/speckit-clarify` → `/speckit-plan` → `/speckit-tasks`
→ `/speckit-analyze` → `/speckit-implement`

## Git
- Tek ana dal: `main`. Doğrudan `main`'e commit yok.
- Spec işleri: Spec Kit'in açtığı `NNN-kisa-isim` branch'i.
  Spec dışı işler: `chore/…`, `fix/…`, `docs/…`.
- Conventional Commits: `feat(scope): …`, `fix`, `refactor`, `test`, `chore`, `docs`.
- Branch bitince: push → PR → kullanıcı onayı → `main`'e merge → branch silinir.

## Yapı
```
index.ts, src/App.tsx Giriş ve kök: sağlayıcılar, açılış ekranı, fiyat eşitleme
src/navigation/      React Navigation: RootStack (sekmeler + detay ekranları), Tabs
src/screens/         Ekranlar: Overview, AssetDetail, Transactions, Prices, Goals, Settings
src/shared/          Uygulama geneli: theme (DESIGN.md token'ları), i18n (tr/en),
                     money (Minor4 tam sayı para), db (SQLite + migration), components
src/features/prices/ Fiyat katmanı: sources/ (her kaynak bir adaptör), http.ts (ağa
                     çıkan TEK dosya), refresh (yedekleme), cache, store, components
src/features/ledger/ İşlemler ve varlıklar: fraction (BigInt tam kesir), ledger (ortalama
                     maliyet, satış kuralı), holdings, input, format, repository, store
src/features/yardstick/ Ölçü birimi (₺ $ € gr): units, rates (tarih fiyatı kuralı),
                     convert (birimde değer/maliyet/kazanç), contrast, store, components
src/features/goals/  Hedefler: kendi biriminde, elde tutulan miktardan türetilir
                     (progress, text, repository, store, components); saklanan tek şey hedefin kendisi
src/features/backup/ Dışa/içe aktarma: format (JSON biçimi ve tüm denetimler, saf),
                     repository (tek işlemde yerine koyma), actions (sistem dosya penceresi)
src/features/inflation/ Enflasyona göre getiri: cpi.json (uygulamayla gelen TÜFE, Eurostat
                     HICP; scripts/update-cpi.py ile sürümden önce yenilenir), priceIndex, real
src/features/onboarding/ İlk açılış tanıtımı: yalnızca veri yokken ve bir kez (store.decide)
src/features/prices/sources/history/ Geçmiş fiyat kaynakları (Frankfurter, aylık altın)
scripts/             build-icon.py: ikon ve açılış görseli token'lardan çizilir;
                     update-cpi.py: enflasyon endeksini yeniler (uygulama ağdan istemez)
specs/NNN-…/         Spec Kit belgeleri
```
- Ağ erişimi yalnızca `src/features/prices/http.ts` içinde; ESLint başka her yerde
  `fetch`, `XMLHttpRequest`, `WebSocket` ve HTTP paketlerini yasaklar.
- Renk, yazı tipi, boyut yalnızca `src/shared/theme/` içinden gelir.
- Uygulama adı tek kaynakta: `src/shared/product.json`. Ad tasarıma yansımaz.
- Para float değil, Minor4 tam sayı (1/10.000 ₺); kaynak metninden doğrudan ayrıştırılır.
  Hesaplar BigInt kesirle tamdır, yuvarlama yalnızca gösterimde (`ledger/format.ts`).
- Geçmiş fiyat istekleri sabit URL'dir, herkes için aynıdır; kullanıcının tarihini veya
  varlığını asla içermez (003 FR-012). Yaklaşık değerler "≈" ile işaretlenir.
- Varlıklar saklanmaz, her seferinde işlemlerden türetilir; satış, o tarihteki miktarı
  aşamaz (`ledger.ts` `applyChange`, her ekleme/düzenleme/silmeden önce).
- F-Droid'de yayınlanacak: Google bağımlılığı yok (Play Services, Firebase, Play Core,
  analitik/çökme SDK'sı yok), her bağımlılık özgür yazılım. Yeni paket eklemeden önce
  kontrol et (`docs/DECISIONS.md` D7). APK boyutunu gözet (D8).

## Birleştirme kapıları
Her PR'dan önce hepsi temiz geçmeli:
```bash
npm ci
npx tsc --noEmit
npm run lint
npm test
```
Ardından özelliğin `quickstart.md` adımları emülatörde (gerekirse release APK ile)
denenir, sonuçlar `checklists/device-validation.md`'ye yazılır.

## Android derleme ortamı
- JDK 17: `JAVA_HOME=~/.local/opt/jdk-17.0.21+9`
- SDK: `ANDROID_HOME=~/Android/Sdk`, emülatör AVD `kalkkil_test`
- `android/` depoda yok (CNG); her derlemede yeniden üretilir:
```bash
npx expo prebuild --platform android --clean
npx expo run:android                          # debug, Metro ile
cd android && ./gradlew assembleRelease       # çevrimdışı denemeler için release APK
```
- Debug derleme Metro'ya muhtaçtır (`adb reverse tcp:8081 tcp:8081`); çevrimdışı ve
  açılış süresi denemeleri release APK ile yapılır.

## Test yaklaşımı
- Ana iş mantığı (hesaplar, dönüşümler, kaynak ayrıştırma) birim testli.
- Uzun ve kapsamlı test takımı yazılmaz; kritik akışlar emülatörde elle doğrulanır.
