# Quickstart: Export and Import

Release APK on the emulator (AVD `kalkkil_test`) with existing transactions and goals.

1. **Export**: Settings → Your data → Export data → pick Downloads → allow. Expect
   "N işlem ve M hedef limon-YYYY-MM-DD.json dosyasına yazıldı." Pull the file with
   `adb shell ls /sdcard/Download` and check it is readable JSON with integer amounts.
2. **Cancel export**: tap Export data, press back in the folder dialog. No message.
3. **Import over data**: delete a goal and a transaction in the app, then Import data →
   pick the file. Confirmation shows the file's date and counts and the phone's counts.
   Cancel → nothing changes. Import again → Replace → Overview, asset detail and Goals
   match the state at export (SC-001).
4. **Invalid files**: push a non-JSON file, a JSON file from elsewhere, a file with
   `"version": 2` and one with an oversold sale; each shows its reason and nothing
   changes.
5. **Settings travel**: export with yardstick gr and language English; set them back;
   import; the yardstick and language follow.
6. **Fresh install**: uninstall, install, import the file; every figure is as before.
7. **Size and permissions**: APK grows under 100 KB; `aapt dump permissions` lists only
   INTERNET.
8. **Large text and TalkBack**: font scale 2.0, buttons wrap; outcome line is read out.
