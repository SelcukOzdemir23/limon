# Device Validation: Onboarding

**Date**: 2026-12-12 · **Build**: release APK, x86_64, emulator `kalkkil_test`
(system language en-US)

| # | quickstart step | Result |
|---|---|---|
| 1 | Upgrade with data | Pass: Overview opens at 2.601.336,57 ₺, no introduction; cold start 329 ms |
| 2 | Fresh walk | Pass: "Step 1 of 3" in the phone language; Türkçe switches to "Adım 1 / 3" at once; step 2 picks gr; back returns to step 1; step 3 shows import |
| 3 | Import refused | Pass: version-2 file → "Bu dosya uygulamanın daha yeni bir sürümüyle yapılmış…", stays on step 3 |
| 4 | Import | Pass: Overview with 2,601,336.57 ₺ (file's settings applied); reopen → Overview |
| 5 | Skip | Pass: empty Overview; reopen → Overview |
| 6 | Largest font | Pass: step 3 at 2.0 fits with Başla reachable |
| — | Closed mid-way | Pass: reopening starts at step 1 with Türkçe kept |
| — | Size | x86_64 APK +10 KB against 005 (SC-004) |

**Found and fixed**: after a font size change while the app was open, every file
dialog failed (export said "could not be written", import did nothing). Cause in
expo-modules-core; the app now says the dialog could not open and that reopening the
app fixes it (DECISIONS D12). Checked: normal cancel stays silent, normal import works,
after the rebuild both buttons show the message, after a restart the dialog opens.
