import { supabase } from '../lib/supabase';
import {
  BodyMeasurement,
  Exercise,
  ProgressPhoto,
  Routine,
  UserSettings,
  Workout,
} from '../types/hevy';

export interface BulkyPayload {
  settings: UserSettings;
  exercises: Exercise[];
  routines: Routine[];
  workouts: Workout[];
  measurements: BodyMeasurement[];
  progressPhotos: ProgressPhoto[];
  pinnedNotes: Record<string, string>;
}

export async function pushAllToCloud(userId: string, email: string | undefined, data: BulkyPayload) {
  if (!supabase) throw new Error('Supabase is not configured.');

  // 1. User profile
  await supabase.from('users').upsert({
    id: userId,
    email: email ?? null,
    name: data.settings.name,
    username: data.settings.username,
    bio: data.settings.bio,
    avatar_uri: data.settings.avatarUri ?? null,
    weight_unit: data.settings.weightUnit,
    default_rest_seconds: data.settings.defaultRestSeconds,
    theme: data.settings.theme,
    accent_theme: data.settings.accentTheme,
    weekly_goal_workouts: data.settings.weeklyGoalWorkouts,
    updated_at: new Date().toISOString(),
  });

  // 2. Custom exercises & pinned notes
  const customOrPinned = data.exercises.filter((e) => e.isCustom || data.pinnedNotes[e.id]);
  if (customOrPinned.length > 0) {
    await supabase.from('exercises').upsert(
      customOrPinned.map((e) => ({
        id: e.id,
        user_id: userId,
        name: e.name,
        primary_muscle: e.primaryMuscle,
        secondary_muscles: e.secondaryMuscles,
        equipment: e.equipment,
        exercise_type: e.exerciseType,
        instructions: e.instructions,
        is_custom: !!e.isCustom,
        pinned_note: data.pinnedNotes[e.id] ?? null,
        updated_at: new Date().toISOString(),
      }))
    );
  }

  // 3. Routines
  if (data.routines.length > 0) {
    await supabase.from('routines').upsert(
      data.routines.map((r) => ({
        id: r.id,
        user_id: userId,
        title: r.title,
        folder: r.folder ?? null,
        notes: r.notes ?? null,
        exercises: r.exercises,
        updated_at: r.updatedAt ?? new Date().toISOString(),
      }))
    );
  }

  // 4. Workouts & Workout Sets
  if (data.workouts.length > 0) {
    await supabase.from('workouts').upsert(
      data.workouts.map((w) => ({
        id: w.id,
        user_id: userId,
        title: w.title,
        notes: w.notes ?? null,
        photos: w.photos ?? [],
        started_at: w.startedAt,
        ended_at: w.endedAt,
        duration_seconds: w.durationSeconds,
        routine_id: w.routineId ?? null,
        exercises: w.exercises,
        updated_at: new Date().toISOString(),
      }))
    );

    const setsRows = data.workouts.flatMap((w) =>
      w.exercises.flatMap((ex) =>
        ex.sets.map((s, idx) => ({
          id: s.id,
          user_id: userId,
          workout_id: w.id,
          exercise_id: ex.exerciseId,
          set_index: idx,
          set_type: s.type,
          weight_kg: s.weight,
          reps: s.reps,
          band_colors: s.bandColors ?? null,
          band_resistance: s.bandResistance ?? null,
          completed: s.completed,
          is_pr: !!s.isPR,
        }))
      )
    );
    if (setsRows.length > 0) {
      await supabase.from('workout_sets').upsert(setsRows);
    }
  }

  // 5. Measurements
  if (data.measurements.length > 0) {
    await supabase.from('measurements').upsert(
      data.measurements.map((m) => ({
        id: m.id,
        user_id: userId,
        recorded_at: m.recordedAt,
        weight_kg: m.weightKg ?? null,
        body_fat_pct: m.bodyFatPct ?? null,
        chest_cm: m.chestCm ?? null,
        waist_cm: m.waistCm ?? null,
        hips_cm: m.hipsCm ?? null,
        arms_cm: m.armsCm ?? null,
        thighs_cm: m.thighsCm ?? null,
        notes: m.notes ?? null,
        updated_at: new Date().toISOString(),
      }))
    );
  }

  // 6. Progress Photos
  if (data.progressPhotos.length > 0) {
    await supabase.from('progress_photos').upsert(
      data.progressPhotos.map((p) => ({
        id: p.id,
        user_id: userId,
        taken_at: p.takenAt,
        uri: p.uri,
        weight_kg: p.weightKg ?? null,
        label: p.label ?? null,
        notes: p.notes ?? null,
        updated_at: new Date().toISOString(),
      }))
    );
  }
}

export async function pullAllFromCloud(userId: string): Promise<Partial<BulkyPayload> | null> {
  if (!supabase) return null;

  const [userRes, exRes, routineRes, workoutRes, measRes, photoRes] = await Promise.all([
    supabase.from('users').select('*').eq('id', userId).maybeSingle(),
    supabase.from('exercises').select('*').eq('user_id', userId),
    supabase.from('routines').select('*').eq('user_id', userId),
    supabase.from('workouts').select('*').eq('user_id', userId).order('started_at', { ascending: false }),
    supabase.from('measurements').select('*').eq('user_id', userId).order('recorded_at', { ascending: false }),
    supabase.from('progress_photos').select('*').eq('user_id', userId).order('taken_at', { ascending: false }),
  ]);

  const out: Partial<BulkyPayload> = {};

  if (userRes.data) {
    const u = userRes.data;
    out.settings = {
      name: u.name ?? 'Athlete',
      username: u.username ?? 'bulky_lifter',
      bio: u.bio ?? '',
      avatarUri: u.avatar_uri ?? undefined,
      weightUnit: u.weight_unit === 'lbs' ? 'lbs' : 'kg',
      defaultRestSeconds: u.default_rest_seconds ?? 90,
      theme: u.theme === 'light' ? 'light' : 'dark',
      accentTheme: u.accent_theme ?? 'blue',
      weeklyGoalWorkouts: u.weekly_goal_workouts ?? 4,
    };
  }

  if (exRes.data && exRes.data.length > 0) {
    const pinnedNotes: Record<string, string> = {};
    const customExercises: Exercise[] = [];
    for (const row of exRes.data) {
      if (row.pinned_note) pinnedNotes[row.id] = row.pinned_note;
      if (row.is_custom) {
        customExercises.push({
          id: row.id,
          name: row.name,
          primaryMuscle: row.primary_muscle,
          secondaryMuscles: row.secondary_muscles ?? [],
          equipment: row.equipment,
          exerciseType: row.exercise_type,
          instructions: row.instructions ?? [],
          isCustom: true,
        });
      }
    }
    out.pinnedNotes = pinnedNotes;
    out.exercises = customExercises;
  }

  if (routineRes.data && routineRes.data.length > 0) {
    out.routines = routineRes.data.map((r) => ({
      id: r.id,
      title: r.title,
      folder: r.folder ?? undefined,
      notes: r.notes ?? undefined,
      exercises: r.exercises ?? [],
      updatedAt: r.updated_at,
    }));
  }

  if (workoutRes.data && workoutRes.data.length > 0) {
    out.workouts = workoutRes.data.map((w) => ({
      id: w.id,
      title: w.title,
      notes: w.notes ?? undefined,
      photos: w.photos ?? undefined,
      startedAt: w.started_at,
      endedAt: w.ended_at,
      durationSeconds: w.duration_seconds,
      routineId: w.routine_id ?? undefined,
      exercises: w.exercises ?? [],
    }));
  }

  if (measRes.data) {
    out.measurements = measRes.data.map((m) => ({
      id: m.id,
      recordedAt: m.recorded_at,
      weightKg: m.weight_kg,
      bodyFatPct: m.body_fat_pct,
      chestCm: m.chest_cm,
      waistCm: m.waist_cm,
      hipsCm: m.hips_cm,
      armsCm: m.arms_cm,
      thighsCm: m.thighs_cm,
      notes: m.notes ?? undefined,
    }));
  }

  if (photoRes.data) {
    out.progressPhotos = photoRes.data.map((p) => ({
      id: p.id,
      takenAt: p.taken_at,
      uri: p.uri,
      weightKg: p.weight_kg,
      label: p.label ?? undefined,
      notes: p.notes ?? undefined,
    }));
  }

  return out;
}
