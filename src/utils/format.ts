import { ExercisePR, SetType, WeightUnit, Workout, WorkoutExercise, WorkoutSet } from '../types/hevy';

const KG_TO_LBS = 2.20462262;

export function generateId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function convertWeight(kg: number, unit: WeightUnit): number {
  if (unit === 'kg') return Math.round(kg * 10) / 10;
  return Math.round(kg * KG_TO_LBS * 10) / 10;
}

export function toKg(value: number, unit: WeightUnit): number {
  if (unit === 'kg') return value;
  return Math.round((value / KG_TO_LBS) * 100) / 100;
}

export function formatWeight(kg: number, unit: WeightUnit): string {
  const val = convertWeight(kg, unit);
  if (val >= 1000) {
    return `${Math.round(val).toLocaleString()} ${unit}`;
  }
  return `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)} ${unit}`;
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${rem}s`;
  return `${rem}s`;
}

export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  if (h > 0) return `${h}:${pad(m)}:${pad(rem)}`;
  return `${pad(m)}:${pad(rem)}`;
}

export function formatWorkoutDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function estimate1RM(weightKg: number, reps: number): number {
  if (reps <= 0 || weightKg <= 0) return 0;
  if (reps === 1) return weightKg;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

export function computeSetVolumeKg(set: WorkoutSet): number {
  if (!set.completed) return 0;
  const w = set.weight ?? 0;
  const r = set.reps ?? 0;
  return w * r;
}

export function computeWorkoutVolumeKg(workout: { exercises: WorkoutExercise[] }): number {
  return workout.exercises.reduce(
    (acc, ex) => acc + ex.sets.reduce((sAcc, s) => sAcc + computeSetVolumeKg(s), 0),
    0
  );
}

export function computeWorkoutCompletedSets(workout: { exercises: WorkoutExercise[] }): number {
  return workout.exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0
  );
}

export function computeWorkoutPRCount(workout: { exercises: WorkoutExercise[] }): number {
  return workout.exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed && s.isPR).length,
    0
  );
}

export function computeExercisePR(workouts: Workout[], exerciseId: string): ExercisePR {
  let bestWeightKg = 0;
  let best1RMKg = 0;
  let bestSetVolumeKg = 0;
  let bestReps = 0;

  for (const w of workouts) {
    for (const ex of w.exercises) {
      if (ex.exerciseId !== exerciseId) continue;
      for (const s of ex.sets) {
        if (!s.completed) continue;
        const weight = s.weight ?? 0;
        const reps = s.reps ?? 0;
        if (weight > bestWeightKg) bestWeightKg = weight;
        if (reps > bestReps) bestReps = reps;
        const vol = weight * reps;
        if (vol > bestSetVolumeKg) bestSetVolumeKg = vol;
        const est = estimate1RM(weight, reps);
        if (est > best1RMKg) best1RMKg = est;
      }
    }
  }

  return { bestWeightKg, best1RMKg, bestSetVolumeKg, bestReps };
}

export function getSetTypeBadge(type: SetType, normalIndex: number): string {
  switch (type) {
    case 'warmup':
      return 'W';
    case 'failure':
      return 'F';
    case 'dropset':
      return 'D';
    case 'normal':
    default:
      return String(normalIndex);
  }
}
