# Implementation Plan: Onboarding

**Branch**: `006-onboarding` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/006-onboarding/spec.md`

## Summary

A first-run introduction of three steps, rendered by `App` in place of the navigator
while a small store says it should show. The store decides once at start from one
SQLite query: a setting `onboarded` and the count of transactions and goals. The steps
reuse existing pieces: the language segmented control, `YardstickSwitch` and the 005
import actions. No new package, no migration.

## Technical Context

**Language/Version**: TypeScript 6 (strict), React 19.2, React Native 0.85 (Hermes)

**Primary Dependencies**: unchanged

**Storage**: `settings` key `onboarded` (no migration)

**Testing**: Jest for the start decision (contracts/onboarding.md); emulator walkthrough

**Target Platform**: Android 10+ (API 29)

**Project Type**: mobile app

**Performance Goals**: splash waits for one extra query; cold start unchanged (SC-003)

**Constraints**: no illustrations (DESIGN.md §8); tokens only; voice §6

**Scale/Scope**: one store, one component, 17 strings per language, 3 test cases

## Constitution Check

| Principle | How this plan complies |
|---|---|
| I. Private by Design | Nothing new leaves the phone; the text restates the privacy promise |
| II. Honest Numbers | No numbers shown; no example figures that could be mistaken for data |
| III. Your Yardstick | Step 2 introduces it with the same switch as Overview |
| IV. Goals in Their Own Unit | Untouched |
| V. Fewer, Finished | Three steps, skip, back, import; no "show again", no animation |
| VI. Original Interface | Type only, one primary button, quiet Skip; no illustrations |
| VII. Accessible, Bilingual | TR/EN, step announced with its place, header roles, largest font scrolls |
| VIII. Focused Quality | The start decision is a pure, tested function |

**Result**: PASS.

## Project Structure

```text
src/features/onboarding/
├── store.ts                 # decide(), useOnboarding (load, finish)
├── onboarding.test.ts
└── components/Onboarding.tsx
src/App.tsx                  # splash waits for it; renders it instead of the navigator
src/shared/i18n/{tr,en}.ts   # intro.* strings
```

## Complexity Tracking

None.
