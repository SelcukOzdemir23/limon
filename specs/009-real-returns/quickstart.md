# Quickstart: Real Returns Against Inflation

Release APK on the emulator (AVD `kalkkil_test`), Türkçe, then English.

1. `python3 scripts/update-cpi.py` prints `2005-01 … <last>`, and `git diff` shows only
   new months.
2. Gates: `npx tsc --noEmit`, `npm run lint`, `npm test`, `npx prettier --check .`.
3. Add 1 gram of gold at 2.000 ₺ dated 2023-03-15. On Overview in ₺, the line reads
   "Enflasyona göre ≈ …". Check it by hand:
   `real% = V ÷ (2000 × I(last) ÷ I(2023-03)) − 1`.
4. Tap the line. The sheet shows the real gain, the cost in today's lira, "Mart 2023 –
   <last>", the index name, the Eurostat link and the data's last month.
5. Open the gram gold asset page: the "Enflasyona göre" figure matches.
6. Switch to $ and gr: the line and the figure disappear. Switch back to ₺: they return.
7. Settings → sources list: the index is listed with its range and "Uygulamayla gelir".
8. Dark theme, the largest font, and TalkBack on the line (one sentence, a button).
9. Turn the network off: everything above still works.
10. APK size versus `main`: under 30 KB more.
