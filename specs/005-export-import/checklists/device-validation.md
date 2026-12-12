# Device Validation: Export and Import

**Date**: 2026-12-12 · **Build**: release APK, x86_64, emulator `kalkkil_test` (Android 16)
**Data**: 501 transactions over all eight assets, 4 goals, 3 daily records

| # | quickstart step | Result |
|---|---|---|
| 1 | Export to Documents | Pass: folder dialog, "501 işlem ve 4 hedef limon-2026-12-12.json dosyasına yazıldı."; file 106 KB, indented JSON, integer amounts, 501/4/3 rows |
| 2 | Cancel a dialog | Pass: backing out of the file dialog returns to Settings with no message |
| 3 | Import over data | Pass: confirmation "Bu dosya 12.12.2026 tarihli ve içinde 2 işlem ve 0 hedef var." / "…telefondaki 501 işlem ve 4 hedef yerine geçecek…"; Vazgeç leaves Overview at 2.601.336,57 ₺; Yerine koy replaces; re-importing the full file restores 2.601.336,57 ₺, +1.072,92 ₺ and all four goals exactly |
| 4 | Invalid files | Pass: broken JSON and foreign JSON → "Bu, bu uygulamanın dışa aktardığı bir dosya değil…"; version 2 → "…daha yeni bir sürümüyle yapılmış…"; oversold → "Dosyada 01.01.2000 tarihli Çeyrek altın satışı, o gün eldekinden fazla. Hiçbir şey değişmedi." Data unchanged each time |
| 5 | Settings travel | Pass: a file with yardstick gr and language English switched the app to English and grams at once, Goals empty; the outcome line follows the new language (fixed during validation) |
| 6 | Fresh install | Not run on the emulator (would wipe the test data); covered by steps 3 and 5, which replace everything |
| 7 | Size and permissions | Pass: x86_64 APK 19,221,339 bytes, +71,952 bytes against 004 (SC-004 < 100 KB); permissions: INTERNET only |
| 8 | Large text | Pass at font scale 2.0: both buttons fit side by side; body wraps |
| — | Speed (SC-002) | Pass: 501 transactions import before the first UI poll returns (a poll takes ~2 s); export of the same data writes at once |

Follow-up: none for this feature. The status bar over scrolled content remains on the
interface pass.
