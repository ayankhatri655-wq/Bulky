# BULKY — Version 1.1 (Latest)

**Bulky** (`com.ayankhatri.bulky`) is an offline-first, dark-themed workout, calisthenics, nutrition, and body-tracking Android app built with Expo (SDK 54) & React Native.

Download the latest APK from [GitHub Releases (`latest`)](https://github.com/ayankhatri655-wq/Bulky/releases/tag/latest).

---

## Features

### 1. Workout & Routine Logging
- **Active Workout Logger**: Track sets, reps, weight (`kg` / `lbs`), set types (`Normal`, `Warmup`, `Failure`, `Dropset`), automatic PR detection, previous-session comparison, and built-in **Rest Timer**.
- **Routines & Splits**: Pre-built and custom workout routines with 1-tap start.
- **Resistance Band Support**: Dedicated band color tracking (`Yellow`, `Red`, `Green`, `Blue`, `Black`, and multi-band combinations) and band resistance logging.
- **Journey Fitness Photo**: Optional in-app camera capture when finishing a workout, saving date, time, volume, exercises, and reps alongside the photo.

### 2. Exercise Library & Calisthenics
- **Search & Filter**: Fast `FlashList`-powered library with muscle-group and equipment filters plus custom exercise creation.
- **Calisthenics Progression**: Categorized **Beginner**, **Intermediate**, **Advanced**, and **Elite** calisthenics movements (push, pull, core, legs, static holds, rings, plyometrics, and mobility).
- **Exercise Detail (4 Tabs)**: **Summary** (muscle illustration, period charts, personal records, strength level bar), **History**, **How to** (step-by-step instructions + pinned notes), and **Leaderboard** placeholder.

### 3. Meals & Calorie Tracking
- **Offline Food Database**: Built-in Indian & global fitness food catalog across 9 categories (`Indian`, `Protein`, `Grains & Carbs`, `Dairy`, `Fruits`, `Vegetables`, `Snacks & Nuts`, `Beverages`, `Supplements`) plus custom food creation.
- **Daily Macros & Calories**: Track Eaten, Goal, Remaining, and Burned kcal along with **Protein**, **Carbs**, and **Fat** progress bars across **Breakfast**, **Lunch**, **Dinner**, and **Snacks**.
- **Water Intake Tracker**: Daily glass/liter hydration logging.

### 4. Progress, Body Measurements & Timelapse
- **Training Volume Analytics**: Interactive Line & Bar charts for `This Week`, `This Month`, `3 Months`, `6 Months`, and `1 Year` with day/period drill-down and smart training suggestions.
- **Body Measurements**: Log bodyweight, body fat %, chest, waist, hips, arms, and thighs with trend charts.
- **Progress Photos & Timelapse**: Date-grouped progress gallery, before/after comparison, and day-to-day timelapse generator.
- **Daily Steps**: Step counter with goal presets, manual logging, and optional phone pedometer sync.

### 5. 12 Native Android Home-Screen Widgets
- **Daily Activity**, **Quick Start Workout**, **Workout Timer**, **Workout Streak**, **Set Tracker**, **Weekly Statistics**, **Muscle Recovery**, **Personal Records**, **Weight Tracker**, **Workout Schedule**, **Training Volume**, and **Last Workout**.
- Supports Android launcher resizing (`1×1`, `2×1`, `2×2`, `4×2`, `4×4`), global & per-widget independent themes (`Auto` / `Dark` / `Light`), custom accent colors, and Bulky badge toggles from **Settings → Home Screen Widgets**.

### 6. Themes, Sync & Data Control
- **Dark & Light Mode + 6 Accent Themes** (`Bulky Blue`, `Emerald`, `Crimson`, `Amber`, `Violet`, `Cyan`) and custom Bulky launch animation.
- **Offline-First + Optional Cloud Sync**: Full local `AsyncStorage` persistence with an optional Supabase Cloud Sync & Account toggle in Settings.
- **Export / Import & Reset**: Export all data as JSON, export workouts as CSV, import JSON backups, or use **Reset Data** to start fresh while keeping workout routines.
