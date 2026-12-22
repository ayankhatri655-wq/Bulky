# Hevy (Expo / React Native Clone)

A clean-room Expo (SDK 54) + React Native + TypeScript workout tracker inspired by Hevy, informed by reverse-engineering `/data/user/0/com.bgsdev/files/home/Hevy/base.apk` (Expo SDK 54, React Native + Hermes).

## Features (Core MVP)

- **Home (Workout History)**: Feed of logged workouts with duration, total volume, completed sets, PR badges, exercise breakdown, and workout detail modal.
- **Workout & Routines**:
  - Quick-start empty workout or launch from saved **Routines** (Push / Pull / Legs included).
  - **Routine Builder** to create, edit, and delete custom workout templates.
  - **Live Workout Logger**: Elapsed timer, automatic **Rest Timer** (`-15s` / `+15s` / `Skip`), set types (`1..N` Normal, `W` Warmup, `F` Failure, `D` Drop Set), previous-set reference (`PREVIOUS`), weight/reps logging, PR detection, and minimize/resume floating bar.
- **Exercises Library**: 38+ built-in exercises across muscle groups and equipment types, search & muscle-group filter chips, **Personal Records** (Heaviest Weight, Est. 1RM, Best Set Volume, Most Reps), and **Custom Exercise** creator.
- **Profile & Analytics**: Athlete summary stats, 7-day volume bar chart, `kg` / `lbs` unit toggle, Dark / Light theme toggle, default rest timer setting, and persistent local storage (`AsyncStorage`).

## Getting Started

```bash
pnpm install
pnpm typecheck
pnpm start
```
