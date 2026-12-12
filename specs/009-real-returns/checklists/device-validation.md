# Device Validation: Real Returns Against Inflation

**Date**: 2026-12-12. Release APK, x86_64, emulator `kalkkil_test` (Android 16, 1080×2400),
Türkçe, dark theme, with existing test data.

| Step | Result |
|---|---|
| 1. `update-cpi.py` | PASS: 2005-01 … 2026-10, 262 months; the file is 7 KB |
| 2. Gates | PASS: tsc, lint, jest 132/132, prettier |
| 3. Overview line in ₺ | PASS: "Enflasyona göre ▼ ≈ −1.346.845,58 ₺ · −%34,0", one line under the change. The formula was checked exactly in unit tests (contract 7, 11) rather than by hand on the device |
| 4. Explanation sheet | PASS: real gain, cost in Ekim 2026 lira, today's value, "Dönem: Ocak 2023 – Ekim 2026", index name, the data's last month, the "beyond" note (the test data has purchases after 2026-10), the approximate note and the Eurostat link |
| 5. Asset page | PASS after a fix: the figure overflowed into the next cell. GainText now shrinks to fit in all three gain cells |
| 6. $ and gr | PASS: the line and the figure disappear in $, and return in ₺ |
| 7. Sources list | PASS: "Enflasyona göre", index name, "Ocak 2005 – Ekim 2026 arası", "Uygulamayla gelir", link |
| 8. Large text (2.0) | PASS: the line wraps under its label; the yardstick switch stays on its row. Dark: PASS. TalkBack: not run (label set to one sentence, role button) |
| 9. Offline | Not run separately: the feature makes no request (index bundled) |
| 10. APK size | PASS: arm64 19,055,954 bytes, +18.3 KB versus the 008 build |
