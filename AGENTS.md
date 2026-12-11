# AGENTS.md — Limon

Limon: hesap istemeyen, veri toplamayan, açık kaynak (GPL-3.0) bir birikim takip uygulaması.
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
app/                 Expo Router ekranları: (tabs)/index (Genel bakış), goals, settings
src/shared/          Uygulama geneli: theme (DESIGN.md token'ları), i18n (tr/en),
                     money (Minor4 tam sayı para), db (SQLite + migration), components
src/features/prices/ Fiyat katmanı: sources/ (her kaynak bir adaptör), http.ts (ağa
                     çıkan TEK dosya), refresh (yedekleme), cache, store, components
scripts/             build-icon.py: ikon ve açılış görseli token'lardan çizilir
specs/NNN-…/         Spec Kit belgeleri
```
- Ağ erişimi yalnızca `src/features/prices/http.ts` içinde; ESLint başka her yerde
  `fetch`, `XMLHttpRequest`, `WebSocket` ve HTTP paketlerini yasaklar.
- Renk, yazı tipi, boyut yalnızca `src/shared/theme/` içinden gelir.
- Uygulama adı tek kaynakta: `src/shared/product.json`. Ad tasarıma yansımaz.
- Para float değil, Minor4 tam sayı (1/10.000 ₺); kaynak metninden doğrudan ayrıştırılır.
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
