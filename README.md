# Bulky (v1.1)

A local-first Expo (SDK 54) + React Native + TypeScript workout tracker with optional Supabase Cloud Sync.

- **Stable (`main`)**: `Bulky` (`com.ayankhatri.bulky`)
- **Beta (`beta`)**: `Bulky Beta` (`com.ayankhatri.bulky.beta`) — installs side-by-side with Stable

## Features
- **Onboarding**: 4-screen dark-fitness onboarding (skippable)
- **Workout Logger**: Live timer, rest timer, `W / 1..N / F / D` set types, photo attachments, and **Resistance Band** color + resistance picker (`Yellow`, `Red`, `Green`, `Blue`, `Black` + combinations)
- **Exercise Library**: `FlashList` powered search, muscle & equipment filters, 80+ exercises (including 42 Resistance Band Split exercises), custom exercises, and **Summary / History / How to** detail modal with Pinned Notes
- **Body Tab**: Bodyweight & body measurements tracking with trend chart + Progress Photos timeline & **Before & After** comparison
- **Profile & Settings**: Editable profile, Weekly Goal, 7-day volume chart, Top Muscles Trained, Dark/Light mode + 6 Accent Themes, **Supabase Cloud Sync**, and **JSON / CSV Export & Import**
- **Smaller APK**: `arm64-v8a` only via `expo-build-properties`, minimal permissions (`INTERNET`, `CAMERA`, `VIBRATE`)

## Setup
```bash
pnpm install
pnpm typecheck
pnpm start
```

For Supabase Cloud Sync, run `supabase/schema.sql` in your Supabase SQL Editor and set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` (see `.env.example`).
