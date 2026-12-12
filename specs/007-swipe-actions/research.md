# Research: Swipe to Edit or Delete

## R1. Gesture implementation

**Decision**: `PanResponder` + `Animated.Value` with the native driver for the
transform. **Rationale**: built into React Native; react-native-gesture-handler and
reanimated would add native code and size (D8) for two lists. **Alternative**: those
libraries (smoother under JS load; not needed at this scale).

## R2. Living with the scroll view

**Decision**: claim the gesture only when `|dx| > 12` and `|dx| > 1.5 |dy|`; once
claimed, refuse to hand it back. Vertical scrolls never move a row.

## R3. Thresholds

**Decision**: 35% of the row width, at most 140 dp; a delete slides the row out, then
deletes; edit springs back and opens the sheet.

## R4. Showing a refusal

**Finding on the emulator**: a sentence above the list was off screen when the row was
far down. **Decision**: show it in the bottom bar used for Undo, as a notice without an
action, for the same 6 s; the undo bar waits until it is gone.

## R5. Accessible alternative

**Decision**: tap keeps opening edit; each row adds a "Delete" accessibility action
(TalkBack's actions menu), calling the same delete with Undo.
