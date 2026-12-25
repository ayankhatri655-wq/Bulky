import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { Pedometer } from 'expo-sensors';
import {
  ActiveWorkout,
  BodyMeasurement,
  Exercise,
  FoodItem,
  MealEntry,
  ProgressPhoto,
  Routine,
  SetType,
  SyncStatus,
  UserSettings,
  Workout,
  WorkoutExercise,
  WorkoutSet,
} from '../types/hevy';
import { DEFAULT_EXERCISES, DEFAULT_ROUTINES } from '../data/exercises';
import { DEFAULT_FOODS } from '../data/foods';
import { ThemePalette, getTheme } from '../constants/theme';
import { computeExercisePR, computeWorkoutVolumeKg, generateId } from '../utils/format';
import { supabase } from '../lib/supabase';
import { BulkyPayload, pullAllFromCloud, pushAllToCloud } from '../services/sync';
import { buildWidgetSnapshot, syncAndroidWidgets } from '../services/widgetBridge';

const STORAGE_KEYS = {
  WORKOUTS: '@bulky/workouts_v1',
  ROUTINES: '@bulky/routines_v1',
  EXERCISES: '@bulky/exercises_v1',
  ACTIVE_WORKOUT: '@bulky/active_workout_v1',
  SETTINGS: '@bulky/settings_v1',
  PINNED_NOTES: '@bulky/pinned_notes_v1',
  MEASUREMENTS: '@bulky/measurements_v1',
  PROGRESS_PHOTOS: '@bulky/progress_photos_v1',
  ONBOARDING_DONE: '@bulky/onboarding_done_v1',
  DAILY_STEPS: '@bulky/daily_steps_v1',
  CUSTOM_FOODS: '@bulky/custom_foods_v1',
  MEAL_ENTRIES: '@bulky/meal_entries_v1',
  WATER_INTAKE: '@bulky/water_intake_v1',
};

const DEFAULT_SETTINGS: UserSettings = {
  name: 'Athlete',
  username: 'bulky_lifter',
  bio: 'Tracking progressive overload & PRs.',
  weightUnit: 'kg',
  defaultRestSeconds: 90,
  theme: 'dark',
  accentTheme: 'blue',
  weeklyGoalWorkouts: 4,
  cloudSyncEnabled: false,
  stepSyncEnabled: false,
  dailyStepsGoal: 10000,
  widgetTheme: 'auto',
  widgetShowLabels: true,
};

interface HevyContextValue {
  ready: boolean;
  theme: ThemePalette;
  settings: UserSettings;
  workouts: Workout[];
  routines: Routine[];
  exercises: Exercise[];
  pinnedNotes: Record<string, string>;
  measurements: BodyMeasurement[];
  progressPhotos: ProgressPhoto[];
  dailySteps: Record<string, number>;
  todaySteps: number;
  foods: FoodItem[];
  mealEntries: MealEntry[];
  waterByDate: Record<string, number>;
  onboardingDone: boolean;
  authUser: { id: string; email?: string } | null;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  activeWorkout: ActiveWorkout | null;
  restRemaining: number;
  restTotal: number;
  isRestRunning: boolean;
  updateSettings: (patch: Partial<UserSettings>) => void;
  startEmptyWorkout: (title?: string) => void;
  startRoutineWorkout: (routine: Routine) => void;
  discardActiveWorkout: () => void;
  finishActiveWorkout: (journeyPhotoUri?: string) => Workout | null;
  updateActiveWorkoutMeta: (patch: Partial<Pick<ActiveWorkout, 'title' | 'notes'>>) => void;
  addPhotoToActiveWorkout: (uri: string) => void;
  removePhotoFromActiveWorkout: (uri: string) => void;
  addExerciseToActiveWorkout: (exerciseId: string) => void;
  removeExerciseFromActiveWorkout: (workoutExerciseId: string) => void;
  addSetToActiveWorkout: (workoutExerciseId: string) => void;
  removeSetFromActiveWorkout: (workoutExerciseId: string, setId: string) => void;
  updateSetInActiveWorkout: (
    workoutExerciseId: string,
    setId: string,
    patch: Partial<WorkoutSet>
  ) => void;
  toggleSetComplete: (workoutExerciseId: string, setId: string) => void;
  cycleSetType: (workoutExerciseId: string, setId: string) => void;
  deleteWorkout: (workoutId: string) => void;
  saveRoutine: (routine: Routine) => void;
  deleteRoutine: (routineId: string) => void;
  addCustomExercise: (exercise: Omit<Exercise, 'id' | 'isCustom'>) => Exercise;
  setPinnedNote: (exerciseId: string, note: string) => void;
  addMeasurement: (m: Omit<BodyMeasurement, 'id'>) => void;
  deleteMeasurement: (id: string) => void;
  addProgressPhoto: (p: Omit<ProgressPhoto, 'id'>) => void;
  deleteProgressPhoto: (id: string) => void;
  completeOnboarding: () => void;
  setTodaySteps: (steps: number) => void;
  addTodaySteps: (delta: number) => void;
  addMealEntry: (entry: Omit<MealEntry, 'id' | 'loggedAt'>) => void;
  removeMealEntry: (id: string) => void;
  addCustomFood: (food: Omit<FoodItem, 'id' | 'isCustom'>) => FoodItem;
  addWaterGlass: (dateKey: string, delta: number) => void;
  syncPhoneSteps: () => Promise<boolean>;
  syncNow: () => Promise<void>;
  signOut: () => Promise<void>;
  importBackupData: (payload: Partial<BulkyPayload>) => void;
  getExerciseById: (id: string) => Exercise | undefined;
  getPreviousSetsForExercise: (exerciseId: string) => WorkoutSet[];
  startRestTimer: (seconds?: number) => void;
  adjustRestTimer: (deltaSeconds: number) => void;
  stopRestTimer: () => void;
  resetAllData: () => Promise<void>;
}

const HevyContext = createContext<HevyContextValue | null>(null);

export function HevyProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [routines, setRoutines] = useState<Routine[]>(DEFAULT_ROUTINES);
  const [exercises, setExercises] = useState<Exercise[]>(DEFAULT_EXERCISES);
  const [pinnedNotes, setPinnedNotes] = useState<Record<string, string>>({});
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  const [progressPhotos, setProgressPhotos] = useState<ProgressPhoto[]>([]);
  const [dailySteps, setDailySteps] = useState<Record<string, number>>({});
  const [onboardingDone, setOnboardingDone] = useState(true);
  const [authUser, setAuthUser] = useState<{ id: string; email?: string } | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [activeWorkout, setActiveWorkout] = useState<ActiveWorkout | null>(null);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [customFoods, setCustomFoods] = useState<FoodItem[]>([]);
  const [mealEntries, setMealEntries] = useState<MealEntry[]>([]);
  const [waterByDate, setWaterByDate] = useState<Record<string, number>>({});

  const [restRemaining, setRestRemaining] = useState(0);
  const [restTotal, setRestTotal] = useState(90);
  const [isRestRunning, setIsRestRunning] = useState(false);

  // Hydrate from AsyncStorage
  useEffect(() => {
    (async () => {
      try {
        const [wRaw, rRaw, eRaw, aRaw, sRaw, pnRaw, mRaw, ppRaw, obRaw, stRaw, cfRaw, meRaw, wiRaw] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.WORKOUTS),
          AsyncStorage.getItem(STORAGE_KEYS.ROUTINES),
          AsyncStorage.getItem(STORAGE_KEYS.EXERCISES),
          AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_WORKOUT),
          AsyncStorage.getItem(STORAGE_KEYS.SETTINGS),
          AsyncStorage.getItem(STORAGE_KEYS.PINNED_NOTES),
          AsyncStorage.getItem(STORAGE_KEYS.MEASUREMENTS),
          AsyncStorage.getItem(STORAGE_KEYS.PROGRESS_PHOTOS),
          AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_DONE),
          AsyncStorage.getItem(STORAGE_KEYS.DAILY_STEPS),
          AsyncStorage.getItem(STORAGE_KEYS.CUSTOM_FOODS),
          AsyncStorage.getItem(STORAGE_KEYS.MEAL_ENTRIES),
          AsyncStorage.getItem(STORAGE_KEYS.WATER_INTAKE),
        ]);
        if (wRaw) setWorkouts(JSON.parse(wRaw));
        if (rRaw) {
          const savedRoutines: Routine[] = JSON.parse(rRaw);
          const savedIds = new Set(savedRoutines.map((r) => r.id));
          const missingDefaults = DEFAULT_ROUTINES.filter((r) => !savedIds.has(r.id));
          setRoutines([...savedRoutines, ...missingDefaults]);
        }
        if (eRaw) {
          const savedExercises: Exercise[] = JSON.parse(eRaw);
          const defaultMap = new Map(DEFAULT_EXERCISES.map((e) => [e.id, e]));
          const enriched = savedExercises.map((e) => {
            const def = defaultMap.get(e.id);
            return def?.calisthenicsLevel ? { ...e, calisthenicsLevel: def.calisthenicsLevel } : e;
          });
          const savedIds = new Set(savedExercises.map((e) => e.id));
          const missingDefaults = DEFAULT_EXERCISES.filter((e) => !savedIds.has(e.id));
          setExercises([...enriched, ...missingDefaults]);
        }
        if (aRaw) setActiveWorkout(JSON.parse(aRaw));
        if (sRaw) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(sRaw) });
        if (pnRaw) setPinnedNotes(JSON.parse(pnRaw));
        if (mRaw) setMeasurements(JSON.parse(mRaw));
        if (ppRaw) setProgressPhotos(JSON.parse(ppRaw));
        if (stRaw) setDailySteps(JSON.parse(stRaw));
        if (cfRaw) setCustomFoods(JSON.parse(cfRaw));
        if (meRaw) setMealEntries(JSON.parse(meRaw));
        if (wiRaw) setWaterByDate(JSON.parse(wiRaw));
        setOnboardingDone(obRaw === 'true');
      } catch {
        // Fallback to default seed data if storage fails
      } finally {
        setReady(true);
      }
    })();
  }, []);

  // Persist updates
  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(workouts)).catch(() => {});
  }, [workouts, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEYS.ROUTINES, JSON.stringify(routines)).catch(() => {});
  }, [routines, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEYS.EXERCISES, JSON.stringify(exercises)).catch(() => {});
  }, [exercises, ready]);

  useEffect(() => {
    if (!ready) return;
    if (activeWorkout) {
      AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_WORKOUT, JSON.stringify(activeWorkout)).catch(() => {});
    } else {
      AsyncStorage.removeItem(STORAGE_KEYS.ACTIVE_WORKOUT).catch(() => {});
    }
  }, [activeWorkout, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings)).catch(() => {});
  }, [settings, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEYS.PINNED_NOTES, JSON.stringify(pinnedNotes)).catch(() => {});
  }, [pinnedNotes, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEYS.MEASUREMENTS, JSON.stringify(measurements)).catch(() => {});
  }, [measurements, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEYS.PROGRESS_PHOTOS, JSON.stringify(progressPhotos)).catch(() => {});
  }, [progressPhotos, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEYS.DAILY_STEPS, JSON.stringify(dailySteps)).catch(() => {});
  }, [dailySteps, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEYS.CUSTOM_FOODS, JSON.stringify(customFoods)).catch(() => {});
  }, [customFoods, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEYS.MEAL_ENTRIES, JSON.stringify(mealEntries)).catch(() => {});
  }, [mealEntries, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEYS.WATER_INTAKE, JSON.stringify(waterByDate)).catch(() => {});
  }, [waterByDate, ready]);

  const foods = useMemo(() => [...customFoods, ...DEFAULT_FOODS], [customFoods]);

  const addMealEntry = useCallback((entry: Omit<MealEntry, 'id' | 'loggedAt'>) => {
    setMealEntries((prev) => [
      { ...entry, id: generateId('meal'), loggedAt: new Date().toISOString() },
      ...prev,
    ]);
  }, []);

  const removeMealEntry = useCallback((id: string) => {
    setMealEntries((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const addCustomFood = useCallback((food: Omit<FoodItem, 'id' | 'isCustom'>): FoodItem => {
    const created: FoodItem = { ...food, id: generateId('food'), isCustom: true };
    setCustomFoods((prev) => [created, ...prev]);
    return created;
  }, []);

  const addWaterGlass = useCallback((dateKey: string, delta: number) => {
    setWaterByDate((prev) => ({
      ...prev,
      [dateKey]: Math.max(0, (prev[dateKey] ?? 0) + delta),
    }));
  }, []);

  const todayKey = new Date().toISOString().slice(0, 10);
  const todaySteps = dailySteps[todayKey] ?? 0;

  // Automatically sync live data to Android home-screen widgets
  useEffect(() => {
    if (!ready) return;
    const snapshot = buildWidgetSnapshot({
      settings,
      workouts,
      routines,
      measurements,
      exercises,
      activeWorkout,
      todaySteps,
    });
    syncAndroidWidgets(snapshot);
  }, [ready, settings, workouts, routines, measurements, exercises, activeWorkout, todaySteps]);

  const setTodaySteps = useCallback((steps: number) => {
    const key = new Date().toISOString().slice(0, 10);
    setDailySteps((prev) => ({ ...prev, [key]: Math.max(0, Math.round(steps)) }));
  }, []);

  const addTodaySteps = useCallback((delta: number) => {
    const key = new Date().toISOString().slice(0, 10);
    setDailySteps((prev) => ({ ...prev, [key]: Math.max(0, (prev[key] ?? 0) + delta) }));
  }, []);

  const syncPhoneSteps = useCallback(async (): Promise<boolean> => {
    try {
      const available = await Pedometer.isAvailableAsync();
      if (!available) return false;
      const perm = await Pedometer.requestPermissionsAsync();
      if (!perm.granted) return false;

      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date();
      try {
        const res = await Pedometer.getStepCountAsync(start, end);
        if (typeof res?.steps === 'number') {
          setTodaySteps(res.steps);
          return true;
        }
      } catch {
        // Android may only support live watchStepCount rather than historical query
      }
      return true;
    } catch {
      return false;
    }
  }, [setTodaySteps]);

  // Live phone step watcher when stepSyncEnabled is ON
  useEffect(() => {
    if (!ready || !settings.stepSyncEnabled) return;
    let sub: { remove: () => void } | null = null;
    let lastWatchSteps = 0;

    (async () => {
      const ok = await syncPhoneSteps();
      if (!ok) return;
      sub = Pedometer.watchStepCount((result) => {
        const delta = Math.max(0, result.steps - lastWatchSteps);
        lastWatchSteps = result.steps;
        if (delta > 0) addTodaySteps(delta);
      });
    })();

    return () => {
      if (sub) sub.remove();
    };
  }, [ready, settings.stepSyncEnabled, syncPhoneSteps, addTodaySteps]);

  // Supabase Auth listener & initial cloud hydration with offline fallback
  useEffect(() => {
    if (!supabase || !ready || !settings.cloudSyncEnabled) return;
    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const u = data.session?.user;
      if (u) {
        setAuthUser({ id: u.id, email: u.email });
        setSyncStatus('syncing');
        try {
          const cloud = await pullAllFromCloud(u.id);
          if (cloud && mounted) {
            if (cloud.settings) setSettings((prev) => ({ ...prev, ...cloud.settings }));
            if (cloud.workouts?.length) setWorkouts(cloud.workouts);
            if (cloud.routines?.length) setRoutines(cloud.routines);
            if (cloud.measurements) setMeasurements(cloud.measurements);
            if (cloud.progressPhotos) setProgressPhotos(cloud.progressPhotos);
            if (cloud.pinnedNotes) setPinnedNotes((prev) => ({ ...prev, ...cloud.pinnedNotes }));
            if (cloud.exercises?.length) {
              setExercises((prev) => {
                const ids = new Set(prev.map((e) => e.id));
                return [...cloud.exercises!.filter((e) => !ids.has(e.id)), ...prev];
              });
            }
          }
          setSyncStatus('synced');
          setLastSyncedAt(new Date().toISOString());
        } catch {
          setSyncStatus('offline');
        }
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      setAuthUser(u ? { id: u.id, email: u.email } : null);
      if (!u) setSyncStatus('idle');
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [ready, settings.cloudSyncEnabled]);

  // Rest timer countdown
  useEffect(() => {
    if (!isRestRunning) return;
    const timer = setInterval(() => {
      setRestRemaining((prev) => {
        if (prev <= 1) {
          setIsRestRunning(false);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRestRunning]);

  const theme = useMemo(
    () => getTheme(settings.theme, settings.accentTheme),
    [settings.theme, settings.accentTheme]
  );

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const getExerciseById = useCallback(
    (id: string) => exercises.find((e) => e.id === id),
    [exercises]
  );

  const getPreviousSetsForExercise = useCallback(
    (exerciseId: string): WorkoutSet[] => {
      for (const w of workouts) {
        const found = w.exercises.find((ex) => ex.exerciseId === exerciseId);
        if (found) {
          return found.sets.filter((s) => s.completed);
        }
      }
      return [];
    },
    [workouts]
  );

  const startEmptyWorkout = useCallback((title = 'Quick Workout') => {
    setActiveWorkout({
      id: generateId('aw'),
      title,
      notes: '',
      startedAt: new Date().toISOString(),
      exercises: [],
    });
  }, []);

  const startRoutineWorkout = useCallback(
    (routine: Routine) => {
      const mappedExercises: WorkoutExercise[] = routine.exercises.map((re) => {
        const prevSets = getPreviousSetsForExercise(re.exerciseId);
        return {
          id: generateId('we'),
          exerciseId: re.exerciseId,
          notes: re.notes,
          restSeconds: re.restSeconds ?? settings.defaultRestSeconds,
          sets: re.sets.map((s, idx) => ({
            id: generateId('ws'),
            type: s.type,
            weight: prevSets[idx]?.weight ?? s.targetWeight ?? null,
            reps: prevSets[idx]?.reps ?? s.targetReps ?? null,
            bandColors: prevSets[idx]?.bandColors ?? s.bandColors,
            bandResistance: prevSets[idx]?.bandResistance,
            completed: false,
          })),
        };
      });

      setActiveWorkout({
        id: generateId('aw'),
        title: routine.title,
        notes: routine.notes ?? '',
        startedAt: new Date().toISOString(),
        exercises: mappedExercises,
        routineId: routine.id,
      });
    },
    [getPreviousSetsForExercise, settings.defaultRestSeconds]
  );

  const discardActiveWorkout = useCallback(() => {
    setActiveWorkout(null);
    setIsRestRunning(false);
    setRestRemaining(0);
  }, []);

  const startRestTimer = useCallback(
    (seconds?: number) => {
      const dur = seconds ?? settings.defaultRestSeconds;
      setRestTotal(dur);
      setRestRemaining(dur);
      setIsRestRunning(true);
    },
    [settings.defaultRestSeconds]
  );

  const adjustRestTimer = useCallback((deltaSeconds: number) => {
    setRestRemaining((prev) => {
      const next = Math.max(0, prev + deltaSeconds);
      if (next === 0) setIsRestRunning(false);
      return next;
    });
  }, []);

  const stopRestTimer = useCallback(() => {
    setIsRestRunning(false);
    setRestRemaining(0);
  }, []);

  const finishActiveWorkout = useCallback(
    (journeyPhotoUri?: string): Workout | null => {
      if (!activeWorkout) return null;
      const endedAt = new Date();
      const startedAt = new Date(activeWorkout.startedAt);
      const durationSeconds = Math.max(
        1,
        Math.floor((endedAt.getTime() - startedAt.getTime()) / 1000)
      );

      // Keep exercises that have at least one completed set
      const cleanedExercises: WorkoutExercise[] = activeWorkout.exercises
        .map((ex) => {
          const prevPR = computeExercisePR(workouts, ex.exerciseId);
          let sessionBestWeight = prevPR.bestWeightKg;

          const sets = ex.sets
            .filter((s) => s.completed)
            .map((s) => {
              const w = s.weight ?? 0;
              const isPR = w > 0 && w > sessionBestWeight;
              if (isPR) sessionBestWeight = w;
              return { ...s, isPR };
            });

          return { ...ex, sets };
        })
        .filter((ex) => ex.sets.length > 0);

      const allPhotos = [
        ...(activeWorkout.photos ?? []),
        ...(journeyPhotoUri ? [journeyPhotoUri] : []),
      ];

      const completedWorkout: Workout = {
        id: generateId('w'),
        title: activeWorkout.title.trim() || 'Workout',
        notes: activeWorkout.notes.trim() || undefined,
        photos: allPhotos.length > 0 ? allPhotos : undefined,
        startedAt: activeWorkout.startedAt,
        endedAt: endedAt.toISOString(),
        durationSeconds,
        exercises: cleanedExercises,
        routineId: activeWorkout.routineId,
      };

      setWorkouts((prev) => [completedWorkout, ...prev]);

      // Save Fitness Journey photo with full workout metadata
      if (journeyPhotoUri) {
        const volKg = computeWorkoutVolumeKg(completedWorkout);
        const summary = cleanedExercises
          .map((ex) => {
            const name = exercises.find((e) => e.id === ex.exerciseId)?.name ?? ex.exerciseId;
            return `${ex.sets.length}× ${name}`;
          })
          .join(', ');
        const latestW = measurements.find((m) => m.weightKg)?.weightKg ?? null;
        setProgressPhotos((prev) => [
          {
            id: generateId('photo'),
            takenAt: endedAt.toISOString(),
            uri: journeyPhotoUri,
            weightKg: latestW,
            label: completedWorkout.title,
            workoutId: completedWorkout.id,
            workoutTitle: completedWorkout.title,
            volumeKg: volKg,
            exercisesSummary: summary,
          },
          ...prev,
        ]);
      }

      setActiveWorkout(null);
      setIsRestRunning(false);
      setRestRemaining(0);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      return completedWorkout;
    },
    [activeWorkout, workouts, exercises, measurements]
  );

  const updateActiveWorkoutMeta = useCallback(
    (patch: Partial<Pick<ActiveWorkout, 'title' | 'notes'>>) => {
      setActiveWorkout((prev) => (prev ? { ...prev, ...patch } : prev));
    },
    []
  );

  const addPhotoToActiveWorkout = useCallback((uri: string) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const existing = prev.photos ?? [];
      if (existing.includes(uri)) return prev;
      return { ...prev, photos: [...existing, uri] };
    });
  }, []);

  const removePhotoFromActiveWorkout = useCallback((uri: string) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      return { ...prev, photos: (prev.photos ?? []).filter((p) => p !== uri) };
    });
  }, []);

  const addExerciseToActiveWorkout = useCallback(
    (exerciseId: string) => {
      const prevSets = getPreviousSetsForExercise(exerciseId);
      const firstWeight = prevSets[0]?.weight ?? null;
      const firstReps = prevSets[0]?.reps ?? null;

      setActiveWorkout((prev) => {
        if (!prev) return prev;
        const newEx: WorkoutExercise = {
          id: generateId('we'),
          exerciseId,
          restSeconds: settings.defaultRestSeconds,
          sets: [
            {
              id: generateId('ws'),
              type: 'normal',
              weight: firstWeight,
              reps: firstReps,
              bandColors: prevSets[0]?.bandColors,
              bandResistance: prevSets[0]?.bandResistance,
              completed: false,
            },
          ],
        };
        return { ...prev, exercises: [...prev.exercises, newEx] };
      });
    },
    [getPreviousSetsForExercise, settings.defaultRestSeconds]
  );

  const removeExerciseFromActiveWorkout = useCallback((workoutExerciseId: string) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        exercises: prev.exercises.filter((ex) => ex.id !== workoutExerciseId),
      };
    });
  }, []);

  const addSetToActiveWorkout = useCallback((workoutExerciseId: string) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        exercises: prev.exercises.map((ex) => {
          if (ex.id !== workoutExerciseId) return ex;
          const lastSet = ex.sets[ex.sets.length - 1];
          const newSet: WorkoutSet = {
            id: generateId('ws'),
            type: 'normal',
            weight: lastSet?.weight ?? null,
            reps: lastSet?.reps ?? null,
            bandColors: lastSet?.bandColors,
            bandResistance: lastSet?.bandResistance,
            completed: false,
          };
          return { ...ex, sets: [...ex.sets, newSet] };
        }),
      };
    });
  }, []);

  const removeSetFromActiveWorkout = useCallback((workoutExerciseId: string, setId: string) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        exercises: prev.exercises.map((ex) => {
          if (ex.id !== workoutExerciseId) return ex;
          return { ...ex, sets: ex.sets.filter((s) => s.id !== setId) };
        }),
      };
    });
  }, []);

  const updateSetInActiveWorkout = useCallback(
    (workoutExerciseId: string, setId: string, patch: Partial<WorkoutSet>) => {
      setActiveWorkout((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          exercises: prev.exercises.map((ex) => {
            if (ex.id !== workoutExerciseId) return ex;
            return {
              ...ex,
              sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
            };
          }),
        };
      });
    },
    []
  );

  const toggleSetComplete = useCallback(
    (workoutExerciseId: string, setId: string) => {
      setActiveWorkout((prev) => {
        if (!prev) return prev;
        let becameComplete = false;
        let exRest = settings.defaultRestSeconds;

        const nextExercises = prev.exercises.map((ex) => {
          if (ex.id !== workoutExerciseId) return ex;
          if (ex.restSeconds) exRest = ex.restSeconds;
          return {
            ...ex,
            sets: ex.sets.map((s) => {
              if (s.id !== setId) return s;
              becameComplete = !s.completed;
              return { ...s, completed: !s.completed };
            }),
          };
        });

        if (becameComplete) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
          startRestTimer(exRest);
        }

        return { ...prev, exercises: nextExercises };
      });
    },
    [settings.defaultRestSeconds, startRestTimer]
  );

  const cycleSetType = useCallback((workoutExerciseId: string, setId: string) => {
    const order: SetType[] = ['normal', 'warmup', 'failure', 'dropset'];
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        exercises: prev.exercises.map((ex) => {
          if (ex.id !== workoutExerciseId) return ex;
          return {
            ...ex,
            sets: ex.sets.map((s) => {
              if (s.id !== setId) return s;
              const idx = order.indexOf(s.type);
              return { ...s, type: order[(idx + 1) % order.length] };
            }),
          };
        }),
      };
    });
  }, []);

  const deleteWorkout = useCallback((workoutId: string) => {
    setWorkouts((prev) => prev.filter((w) => w.id !== workoutId));
  }, []);

  const saveRoutine = useCallback((routine: Routine) => {
    setRoutines((prev) => {
      const exists = prev.some((r) => r.id === routine.id);
      if (exists) {
        return prev.map((r) => (r.id === routine.id ? routine : r));
      }
      return [routine, ...prev];
    });
  }, []);

  const deleteRoutine = useCallback((routineId: string) => {
    setRoutines((prev) => prev.filter((r) => r.id !== routineId));
  }, []);

  const addCustomExercise = useCallback((exercise: Omit<Exercise, 'id' | 'isCustom'>): Exercise => {
    const created: Exercise = {
      ...exercise,
      id: generateId('ex'),
      isCustom: true,
    };
    setExercises((prev) => [created, ...prev]);
    return created;
  }, []);

  const setPinnedNote = useCallback((exerciseId: string, note: string) => {
    setPinnedNotes((prev) => {
      const trimmed = note.trim();
      if (!trimmed) {
        const next = { ...prev };
        delete next[exerciseId];
        return next;
      }
      return { ...prev, [exerciseId]: trimmed };
    });
  }, []);

  const addMeasurement = useCallback((m: Omit<BodyMeasurement, 'id'>) => {
    setMeasurements((prev) => [{ ...m, id: generateId('meas') }, ...prev]);
  }, []);

  const deleteMeasurement = useCallback((id: string) => {
    setMeasurements((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const addProgressPhoto = useCallback((p: Omit<ProgressPhoto, 'id'>) => {
    setProgressPhotos((prev) => [{ ...p, id: generateId('photo') }, ...prev]);
  }, []);

  const deleteProgressPhoto = useCallback((id: string) => {
    setProgressPhotos((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const completeOnboarding = useCallback(() => {
    setOnboardingDone(true);
    AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_DONE, 'true').catch(() => {});
  }, []);

  const syncNow = useCallback(async () => {
    if (!authUser || !supabase) return;
    setSyncStatus('syncing');
    try {
      await pushAllToCloud(authUser.id, authUser.email, {
        settings,
        exercises,
        routines,
        workouts,
        measurements,
        progressPhotos,
        pinnedNotes,
      });
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
    } catch {
      setSyncStatus('error');
    }
  }, [authUser, settings, exercises, routines, workouts, measurements, progressPhotos, pinnedNotes]);

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    setAuthUser(null);
    setSyncStatus('idle');
  }, []);

  const importBackupData = useCallback((payload: Partial<BulkyPayload>) => {
    if (payload.settings) setSettings((prev) => ({ ...prev, ...payload.settings }));
    if (Array.isArray(payload.workouts)) setWorkouts(payload.workouts);
    if (Array.isArray(payload.routines)) setRoutines(payload.routines);
    if (Array.isArray(payload.exercises)) setExercises(payload.exercises);
    if (Array.isArray(payload.measurements)) setMeasurements(payload.measurements);
    if (Array.isArray(payload.progressPhotos)) setProgressPhotos(payload.progressPhotos);
    if (payload.pinnedNotes) setPinnedNotes(payload.pinnedNotes);
  }, []);

  const resetAllData = useCallback(async () => {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
    setWorkouts([]);
    setRoutines(DEFAULT_ROUTINES);
    setExercises(DEFAULT_EXERCISES);
    setPinnedNotes({});
    setMeasurements([]);
    setProgressPhotos([]);
    setDailySteps({});
    setCustomFoods([]);
    setMealEntries([]);
    setWaterByDate({});
    setActiveWorkout(null);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const value: HevyContextValue = {
    ready,
    theme,
    settings,
    workouts,
    routines,
    exercises,
    pinnedNotes,
    measurements,
    progressPhotos,
    dailySteps,
    todaySteps,
    foods,
    mealEntries,
    waterByDate,
    onboardingDone,
    authUser,
    syncStatus,
    lastSyncedAt,
    activeWorkout,
    restRemaining,
    restTotal,
    isRestRunning,
    updateSettings,
    startEmptyWorkout,
    startRoutineWorkout,
    discardActiveWorkout,
    finishActiveWorkout,
    updateActiveWorkoutMeta,
    addPhotoToActiveWorkout,
    removePhotoFromActiveWorkout,
    addExerciseToActiveWorkout,
    removeExerciseFromActiveWorkout,
    addSetToActiveWorkout,
    removeSetFromActiveWorkout,
    updateSetInActiveWorkout,
    toggleSetComplete,
    cycleSetType,
    deleteWorkout,
    saveRoutine,
    deleteRoutine,
    addCustomExercise,
    setPinnedNote,
    addMeasurement,
    deleteMeasurement,
    addProgressPhoto,
    deleteProgressPhoto,
    completeOnboarding,
    setTodaySteps,
    addTodaySteps,
    addMealEntry,
    removeMealEntry,
    addCustomFood,
    addWaterGlass,
    syncPhoneSteps,
    syncNow,
    signOut,
    importBackupData,
    getExerciseById,
    getPreviousSetsForExercise,
    startRestTimer,
    adjustRestTimer,
    stopRestTimer,
    resetAllData,
  };

  return <HevyContext.Provider value={value}>{children}</HevyContext.Provider>;
}

export function useHevy(): HevyContextValue {
  const ctx = useContext(HevyContext);
  if (!ctx) throw new Error('useHevy must be used within HevyProvider');
  return ctx;
}
