import { NativeModules, Platform } from 'react-native';
import {
  ActiveWorkout,
  BodyMeasurement,
  Exercise,
  UserSettings,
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

export interface WidgetSnapshot {
  widgetTheme: 'dark' | 'light';
  showLabels: boolean;
  accentColor: string;
  todaySteps: number;
  dailyStepsGoal: number;
  todayKcal: number;
  activeWorkoutTitle: string;
  currentStreak: number;
  bestStreak: number;
  weeklyWorkouts: number;
  weeklyGoal: number;
  latestWeight: string;
  weightDelta: string;
  weeklyVolume: string;
  weeklySets: number;
  totalPRs: number;
  latestPR: string;
  lastWorkoutTitle: string;
  lastWorkoutMeta: string;
}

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

export function buildWidgetSnapshot(params: {
  settings: UserSettings;
  workouts: Workout[];
  measurements: BodyMeasurement[];
  exercises: Exercise[];
  activeWorkout: ActiveWorkout | null;
  todaySteps: number;
}): WidgetSnapshot {
  const { settings, workouts, measurements, exercises, activeWorkout, todaySteps } = params;
  const resolvedTheme: 'dark' | 'light' =
    settings.widgetTheme && settings.widgetTheme !== 'auto'
      ? settings.widgetTheme
      : settings.theme;
  const accentCfg = ACCENT_THEMES[settings.accentTheme] ?? ACCENT_THEMES.blue;
  const accentColor = resolvedTheme === 'dark' ? accentCfg.darkPrimary : accentCfg.lightPrimary;

  const weekAgo = Date.now() - 7 * 86400000;
  const weeklyList = workouts.filter((w) => new Date(w.startedAt).getTime() >= weekAgo);
  const weeklyVolKg = weeklyList.reduce((acc, w) => acc + computeWorkoutVolumeKg(w), 0);
  const weeklySets = weeklyList.reduce((acc, w) => acc + computeWorkoutCompletedSets(w), 0);

  const streaks = computeStreaks(workouts);

  const withWeight = measurements.filter((m) => m.weightKg != null);
  const latestWeight =
    withWeight.length > 0 ? formatWeight(withWeight[0].weightKg!, settings.weightUnit) : '—';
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

  return {
    widgetTheme: resolvedTheme,
    showLabels: settings.widgetShowLabels !== false,
    accentColor,
    todaySteps,
    dailyStepsGoal: settings.dailyStepsGoal ?? 10000,
    todayKcal: Math.round(todaySteps * 0.04),
    activeWorkoutTitle: activeWorkout?.title ?? '',
    currentStreak: streaks.current,
    bestStreak: streaks.best,
    weeklyWorkouts: weeklyList.length,
    weeklyGoal: settings.weeklyGoalWorkouts,
    latestWeight,
    weightDelta,
    weeklyVolume: formatWeight(weeklyVolKg, settings.weightUnit),
    weeklySets,
    totalPRs,
    latestPR,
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
