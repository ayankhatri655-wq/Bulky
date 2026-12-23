import { NativeModules, Platform } from 'react-native';
import {
  ActiveWorkout,
  BodyMeasurement,
  Exercise,
  Routine,
  UserSettings,
  WidgetTypeId,
  Workout,
} from '../types/hevy';
import { ACCENT_THEMES } from '../constants/theme';
import {
  computeWorkoutCompletedSets,
  computeWorkoutPRCount,
  computeWorkoutVolumeKg,
  convertWeight,
  formatDuration,
  formatWeight,
} from '../utils/format';

export interface ResolvedWidgetOverride {
  widgetTheme: 'dark' | 'light';
  accentColor: string;
  showLabels: boolean;
}

export interface WidgetSnapshot {
  widgetTheme: 'dark' | 'light';
  showLabels: boolean;
  accentColor: string;
  overrides: Partial<Record<WidgetTypeId, ResolvedWidgetOverride>>;
  // 1. Daily Activity
  todaySteps: number;
  dailyStepsGoal: number;
  todayKcal: number;
  todayActiveMin: number;
  // 2. Quick Start
  activeWorkoutTitle: string;
  topRoutineName: string;
  // 3. Workout Timer
  activeWorkoutStartedAtMs: number;
  activeElapsedFormatted: string;
  lastWorkoutDuration: string;
  // 4. Workout Streak
  currentStreak: number;
  bestStreak: number;
  weekActiveDays: number;
  // 5. Set Tracker
  setTrackerPrimary: string;
  setTrackerSub: string;
  setTrackerCompleted: number;
  setTrackerTotal: number;
  // 6. Weekly Statistics (weekly_goal)
  weeklyWorkouts: number;
  weeklyGoal: number;
  weeklyDuration: string;
  weeklyCalories: number;
  // 7. Muscle Recovery
  recoveryHeadline: string;
  recoveryDetail: string;
  recoveredCount: string;
  // 8. Personal Records
  totalPRs: number;
  latestPR: string;
  // 9. Weight Tracker
  latestWeight: string;
  previousWeight: string;
  weightDelta: string;
  // 10. Workout Schedule
  scheduleToday: string;
  scheduleUpcoming: string;
  routinesCount: number;
  // Extra 11 & 12 (Training Volume & Last Workout)
  weeklyVolume: string;
  weeklySets: number;
  lastWorkoutTitle: string;
  lastWorkoutMeta: string;
}

const ALL_WIDGET_TYPES: WidgetTypeId[] = [
  'daily_activity',
  'quick_start',
  'workout_timer',
  'streak',
  'set_tracker',
  'weekly_goal',
  'muscle_recovery',
  'prs',
  'weight',
  'workout_schedule',
  'volume',
  'last_workout',
];

function computeStreaks(workouts: Workout[]): { current: number; best: number } {
  const days = Array.from(new Set(workouts.map((w) => w.startedAt.slice(0, 10)))).sort();
  if (days.length === 0) return { current: 0, best: 0 };

  let best = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    const prev = new Date(days[i - 1]).getTime();
    const cur = new Date(days[i]).getTime();
    if (Math.round((cur - prev) / 86400000) <= 2) {
      run += 1;
      if (run > best) best = run;
    } else {
      run = 1;
    }
  }

  const todayMs = new Date(new Date().toISOString().slice(0, 10)).getTime();
  const lastMs = new Date(days[days.length - 1]).getTime();
  const current = Math.round((todayMs - lastMs) / 86400000) <= 2 ? run : 0;
  return { current, best };
}

function computeMuscleRecovery(workouts: Workout[], exercises: Exercise[]): {
  headline: string;
  detail: string;
  recoveredCount: string;
} {
  const trackedGroups = ['Chest', 'Back', 'Shoulders', 'Legs', 'Arms', 'Core'];
  const now = Date.now();
  const lastTrainedMs: Record<string, number> = {};

  for (const w of workouts) {
    const wMs = new Date(w.startedAt).getTime();
    if (now - wMs > 72 * 3600 * 1000) continue;
    for (const we of w.exercises) {
      const ex = exercises.find((e) => e.id === we.exerciseId);
      const pm = ex?.primaryMuscle ?? '';
      let bucket = 'Core';
      if (pm === 'chest') bucket = 'Chest';
      else if (pm === 'lats' || pm === 'upper_back' || pm === 'lower_back' || pm === 'traps') bucket = 'Back';
      else if (pm === 'shoulders') bucket = 'Shoulders';
      else if (pm === 'quadriceps' || pm === 'hamstrings' || pm === 'glutes' || pm === 'calves') bucket = 'Legs';
      else if (pm === 'biceps' || pm === 'triceps' || pm === 'forearms') bucket = 'Arms';
      if (!lastTrainedMs[bucket] || wMs > lastTrainedMs[bucket]) {
        lastTrainedMs[bucket] = wMs;
      }
    }
  }

  const statuses = trackedGroups.map((g) => {
    const t = lastTrainedMs[g];
    if (!t) return { group: g, pct: 100 };
    const hours = (now - t) / 3600000;
    const pct = Math.min(100, Math.max(10, Math.round((hours / 72) * 100)));
    return { group: g, pct };
  });

  const recovering = statuses.filter((s) => s.pct < 100).sort((a, b) => a.pct - b.pct);
  const readyCount = statuses.filter((s) => s.pct >= 85).length;

  if (recovering.length === 0) {
    return {
      headline: 'All Muscles 100%',
      detail: 'Fully recovered · Ready to train',
      recoveredCount: `${readyCount}/${trackedGroups.length} ready`,
    };
  }

  const topTwo = recovering.slice(0, 2).map((r) => `${r.group} ${r.pct}%`).join(' · ');
  const readyGroups = statuses.filter((s) => s.pct >= 85).map((s) => s.group).slice(0, 2);
  return {
    headline: topTwo,
    detail: readyGroups.length > 0 ? `Ready: ${readyGroups.join(', ')}` : 'Rest & hydrate today',
    recoveredCount: `${readyCount}/${trackedGroups.length} ready`,
  };
}

export function buildWidgetSnapshot(params: {
  settings: UserSettings;
  workouts: Workout[];
  routines: Routine[];
  measurements: BodyMeasurement[];
  exercises: Exercise[];
  activeWorkout: ActiveWorkout | null;
  todaySteps: number;
}): WidgetSnapshot {
  const { settings, workouts, routines, measurements, exercises, activeWorkout, todaySteps } = params;
  const resolvedTheme: 'dark' | 'light' =
    settings.widgetTheme && settings.widgetTheme !== 'auto'
      ? settings.widgetTheme
      : settings.theme;
  const accentCfg = ACCENT_THEMES[settings.accentTheme] ?? ACCENT_THEMES.blue;
  const defaultAccent = resolvedTheme === 'dark' ? accentCfg.darkPrimary : accentCfg.lightPrimary;
  const accentColor = settings.widgetAccentColor || defaultAccent;
  const showLabels = settings.widgetShowLabels !== false;

  const overrides: Partial<Record<WidgetTypeId, ResolvedWidgetOverride>> = {};
  for (const wt of ALL_WIDGET_TYPES) {
    const ov = settings.widgetOverrides?.[wt];
    if (ov) {
      const ovTheme: 'dark' | 'light' =
        ov.theme && ov.theme !== 'auto' ? ov.theme : resolvedTheme;
      overrides[wt] = {
        widgetTheme: ovTheme,
        accentColor: ov.accentColor || accentColor,
        showLabels: ov.showLabels !== undefined ? ov.showLabels : showLabels,
      };
    }
  }

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayWorkouts = workouts.filter((w) => w.startedAt.slice(0, 10) === todayKey);
  const todayWorkoutMin = Math.round(
    todayWorkouts.reduce((acc, w) => acc + w.durationSeconds, 0) / 60
  );
  const todayActiveMin = todayWorkoutMin + Math.round(todaySteps / 110);
  const todayKcal = Math.round(todaySteps * 0.04 + todayWorkoutMin * 6);

  const weekAgo = Date.now() - 7 * 86400000;
  const weeklyList = workouts.filter((w) => new Date(w.startedAt).getTime() >= weekAgo);
  const weeklyVolKg = weeklyList.reduce((acc, w) => acc + computeWorkoutVolumeKg(w), 0);
  const weeklySets = weeklyList.reduce((acc, w) => acc + computeWorkoutCompletedSets(w), 0);
  const weeklyDurationSec = weeklyList.reduce((acc, w) => acc + w.durationSeconds, 0);
  const weeklyCalories = Math.round((weeklyDurationSec / 60) * 6);
  const weekActiveDays = new Set(weeklyList.map((w) => w.startedAt.slice(0, 10))).size;

  const streaks = computeStreaks(workouts);

  const withWeight = measurements.filter((m) => m.weightKg != null);
  const latestWeight =
    withWeight.length > 0 ? formatWeight(withWeight[0].weightKg!, settings.weightUnit) : '—';
  const previousWeight =
    withWeight.length >= 2 ? formatWeight(withWeight[1].weightKg!, settings.weightUnit) : '—';
  let weightDelta = 'Log bodyweight in Body tab';
  if (withWeight.length >= 2) {
    const diff =
      convertWeight(withWeight[0].weightKg!, settings.weightUnit) -
      convertWeight(withWeight[withWeight.length - 1].weightKg!, settings.weightUnit);
    const rounded = Math.round(diff * 10) / 10;
    weightDelta = `${rounded >= 0 ? '+' : ''}${rounded} ${settings.weightUnit} total`;
  } else if (withWeight.length === 1) {
    weightDelta = `Logged ${new Date(withWeight[0].recordedAt).toLocaleDateString()}`;
  }

  let totalPRs = 0;
  let latestPR = 'Log sets to earn PRs';
  for (const w of workouts) {
    const cnt = computeWorkoutPRCount(w);
    totalPRs += cnt;
    if (cnt > 0 && latestPR === 'Log sets to earn PRs') {
      const prEx = w.exercises.find((ex) => ex.sets.some((s) => s.isPR));
      if (prEx) {
        const exName = exercises.find((e) => e.id === prEx.exerciseId)?.name ?? prEx.exerciseId;
        const prSet = prEx.sets.find((s) => s.isPR);
        latestPR = `${exName}: ${
          prSet?.weight != null ? formatWeight(prSet.weight, settings.weightUnit) : `${prSet?.reps ?? 0} reps`
        }`;
      }
    }
  }

  const lastW = workouts[0];
  const lastWorkoutTitle = lastW ? lastW.title : 'No workouts yet';
  const lastWorkoutMeta = lastW
    ? `${formatDuration(lastW.durationSeconds)} · ${formatWeight(
        computeWorkoutVolumeKg(lastW),
        settings.weightUnit
      )}`
    : 'Tap to start training';

  // Active / Latest Set Tracker
  let setTrackerPrimary = 'No active sets';
  let setTrackerSub = 'Start a workout to track sets';
  let setTrackerCompleted = 0;
  let setTrackerTotal = 0;
  if (activeWorkout) {
    for (const ex of activeWorkout.exercises) {
      setTrackerTotal += ex.sets.length;
      setTrackerCompleted += ex.sets.filter((s) => s.completed).length;
    }
    const curEx = activeWorkout.exercises[activeWorkout.exercises.length - 1];
    if (curEx) {
      const exName = exercises.find((e) => e.id === curEx.exerciseId)?.name ?? curEx.exerciseId;
      const lastDone = [...curEx.sets].reverse().find((s) => s.completed) ?? curEx.sets[0];
      setTrackerPrimary = `${setTrackerCompleted}/${setTrackerTotal} sets`;
      setTrackerSub = lastDone
        ? `${exName} · ${lastDone.weight ?? 0}${settings.weightUnit} × ${lastDone.reps ?? 0}`
        : exName;
    }
  } else if (lastW) {
    const done = computeWorkoutCompletedSets(lastW);
    setTrackerCompleted = done;
    setTrackerTotal = done;
    const firstEx = lastW.exercises[0];
    const exName = firstEx
      ? exercises.find((e) => e.id === firstEx.exerciseId)?.name ?? firstEx.exerciseId
      : lastW.title;
    const topSet = firstEx?.sets.find((s) => s.completed);
    setTrackerPrimary = `${done} sets logged`;
    setTrackerSub = topSet
      ? `${exName} · ${topSet.weight ?? 0}${settings.weightUnit} × ${topSet.reps ?? 0}`
      : lastW.title;
  }

  // Workout Timer
  const activeWorkoutStartedAtMs = activeWorkout
    ? new Date(activeWorkout.startedAt).getTime()
    : 0;
  const activeElapsedFormatted = activeWorkout
    ? formatDuration(Math.max(0, Math.floor((Date.now() - activeWorkoutStartedAtMs) / 1000)))
    : lastW
      ? formatDuration(lastW.durationSeconds)
      : '00:00';

  // Muscle Recovery
  const recovery = computeMuscleRecovery(workouts, exercises);

  // Workout Schedule
  const dayIdx = new Date().getDay();
  const todayRoutine = routines.length > 0 ? routines[dayIdx % routines.length] : null;
  const nextRoutine = routines.length > 1 ? routines[(dayIdx + 1) % routines.length] : null;
  const scheduleToday = activeWorkout
    ? `Active: ${activeWorkout.title}`
    : todayRoutine
      ? todayRoutine.title
      : 'Free Training / Rest';
  const scheduleUpcoming = nextRoutine
    ? `Next: ${nextRoutine.title} (${nextRoutine.exercises.length} ex)`
    : routines.length === 1
      ? `${routines[0].exercises.length} exercises planned`
      : 'Create a routine in Workout tab';

  return {
    widgetTheme: resolvedTheme,
    showLabels,
    accentColor,
    overrides,
    todaySteps,
    dailyStepsGoal: settings.dailyStepsGoal ?? 10000,
    todayKcal,
    todayActiveMin,
    activeWorkoutTitle: activeWorkout?.title ?? '',
    topRoutineName: routines[0]?.title ?? 'Quick Workout',
    activeWorkoutStartedAtMs,
    activeElapsedFormatted,
    lastWorkoutDuration: lastW ? formatDuration(lastW.durationSeconds) : '0m',
    currentStreak: streaks.current,
    bestStreak: streaks.best,
    weekActiveDays,
    setTrackerPrimary,
    setTrackerSub,
    setTrackerCompleted,
    setTrackerTotal,
    weeklyWorkouts: weeklyList.length,
    weeklyGoal: settings.weeklyGoalWorkouts,
    weeklyDuration: formatDuration(weeklyDurationSec),
    weeklyCalories,
    recoveryHeadline: recovery.headline,
    recoveryDetail: recovery.detail,
    recoveredCount: recovery.recoveredCount,
    totalPRs,
    latestPR,
    latestWeight,
    previousWeight,
    weightDelta,
    scheduleToday,
    scheduleUpcoming,
    routinesCount: routines.length,
    weeklyVolume: formatWeight(weeklyVolKg, settings.weightUnit),
    weeklySets,
    lastWorkoutTitle,
    lastWorkoutMeta,
  };
}

export function syncAndroidWidgets(snapshot: WidgetSnapshot): void {
  if (Platform.OS !== 'android') return;
  try {
    const bridge = NativeModules.BulkyWidgetBridge;
    if (bridge && typeof bridge.updateWidgetData === 'function') {
      bridge.updateWidgetData(JSON.stringify(snapshot));
    }
  } catch {
    // Ignore when running inside Expo Go without custom native module
  }
}
