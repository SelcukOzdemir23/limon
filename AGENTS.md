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

## Test yaklaşımı
- Ana iş mantığı (hesaplar, dönüşümler, kaynak ayrıştırma) birim testli.
- Uzun ve kapsamlı test takımı yazılmaz; kritik akışlar emülatörde elle doğrulanır.
