# Device Validation: Interface Pass

Emulator `kalkkil_test` (1080×2400), release and debug builds, existing sample data.

| # | Quickstart step | Result |
|---|---|---|
| 1 | Overview: map fills to the bar, no scroll, Diğer strip | Pass (EN dark, TR light) |
| 2 | Tile TalkBack sentence | Not run with TalkBack; labels checked in code |
| 3 | Floating bar: label on the selected tab, last row clear | Pass (Settings scrolled to the end) |
| 4 | Add → Çeyrek → 5: unit "adet/pcs", total above Kaydet, no scroll | Pass |
| 5 | Dün chip and offer row | Not run |
| 6 | Not ekle | Not run |
| 7 | Add on Goals opens the goal sheet; stacked rows | Pass |
| 8 | Asset page: field strip, 2×2 figures, lemon add pill | Pass |
| 9 | Yardstick → gr redraws | Not run |
| 10 | Dark and light | Pass; largest font not run |
| 11 | Empty state | Not run |
| 12 | APK growth (arm64 release) | +12.6 KB against fix/status-bar-scrim (limit 120 KB) |

Found and fixed during the run: the selected tab pill lost its corners under Android's
layout animation (now a fade); values in tiles under 100dp wide shrank too far (now name
and share only).
