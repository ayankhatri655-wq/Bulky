import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import {
  ActiveWorkout,
  Exercise,
  Routine,
  SetType,
  UserSettings,
  Workout,
  WorkoutExercise,
  WorkoutSet,
} from '../types/hevy';
import { DEFAULT_EXERCISES, DEFAULT_ROUTINES, DEFAULT_WORKOUTS } from '../data/exercises';
import { ThemePalette, getTheme } from '../constants/theme';
import { computeExercisePR, generateId } from '../utils/format';

const STORAGE_KEYS = {
  WORKOUTS: '@hevy_clone/workouts_v1',
  ROUTINES: '@hevy_clone/routines_v1',
  EXERCISES: '@hevy_clone/exercises_v1',
  ACTIVE_WORKOUT: '@hevy_clone/active_workout_v1',
  SETTINGS: '@hevy_clone/settings_v1',
  PINNED_NOTES: '@hevy_clone/pinned_notes_v1',
};

const DEFAULT_SETTINGS: UserSettings = {
  name: 'Athlete',
  username: 'hevy_lifter',
  bio: 'Tracking progressive overload & PRs.',
  weightUnit: 'kg',
  defaultRestSeconds: 90,
  theme: 'dark',
  accentTheme: 'blue',
  weeklyGoalWorkouts: 4,
};

interface HevyContextValue {
  ready: boolean;
  theme: ThemePalette;
  settings: UserSettings;
  workouts: Workout[];
  routines: Routine[];
  exercises: Exercise[];
  pinnedNotes: Record<string, string>;
  activeWorkout: ActiveWorkout | null;
  restRemaining: number;
  restTotal: number;
  isRestRunning: boolean;
  updateSettings: (patch: Partial<UserSettings>) => void;
  startEmptyWorkout: (title?: string) => void;
  startRoutineWorkout: (routine: Routine) => void;
  discardActiveWorkout: () => void;
  finishActiveWorkout: () => Workout | null;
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
  const [workouts, setWorkouts] = useState<Workout[]>(DEFAULT_WORKOUTS);
  const [routines, setRoutines] = useState<Routine[]>(DEFAULT_ROUTINES);
  const [exercises, setExercises] = useState<Exercise[]>(DEFAULT_EXERCISES);
  const [pinnedNotes, setPinnedNotes] = useState<Record<string, string>>({});
  const [activeWorkout, setActiveWorkout] = useState<ActiveWorkout | null>(null);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);

  const [restRemaining, setRestRemaining] = useState(0);
  const [restTotal, setRestTotal] = useState(90);
  const [isRestRunning, setIsRestRunning] = useState(false);

  // Hydrate from AsyncStorage
  useEffect(() => {
    (async () => {
      try {
        const [wRaw, rRaw, eRaw, aRaw, sRaw, pnRaw] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.WORKOUTS),
          AsyncStorage.getItem(STORAGE_KEYS.ROUTINES),
          AsyncStorage.getItem(STORAGE_KEYS.EXERCISES),
          AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_WORKOUT),
          AsyncStorage.getItem(STORAGE_KEYS.SETTINGS),
          AsyncStorage.getItem(STORAGE_KEYS.PINNED_NOTES),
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
          const savedIds = new Set(savedExercises.map((e) => e.id));
          const missingDefaults = DEFAULT_EXERCISES.filter((e) => !savedIds.has(e.id));
          setExercises([...savedExercises, ...missingDefaults]);
        }
        if (aRaw) setActiveWorkout(JSON.parse(aRaw));
        if (sRaw) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(sRaw) });
        if (pnRaw) setPinnedNotes(JSON.parse(pnRaw));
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

  const finishActiveWorkout = useCallback((): Workout | null => {
    if (!activeWorkout) return null;
    const endedAt = new Date();
    const startedAt = new Date(activeWorkout.startedAt);
    const durationSeconds = Math.max(1, Math.floor((endedAt.getTime() - startedAt.getTime()) / 1000));

    // Keep exercises that have at least one completed set (or keep all if user logged sets)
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

    const completedWorkout: Workout = {
      id: generateId('w'),
      title: activeWorkout.title.trim() || 'Workout',
      notes: activeWorkout.notes.trim() || undefined,
      photos: activeWorkout.photos?.length ? activeWorkout.photos : undefined,
      startedAt: activeWorkout.startedAt,
      endedAt: endedAt.toISOString(),
      durationSeconds,
      exercises: cleanedExercises,
      routineId: activeWorkout.routineId,
    };

    setWorkouts((prev) => [completedWorkout, ...prev]);
    setActiveWorkout(null);
    setIsRestRunning(false);
    setRestRemaining(0);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    return completedWorkout;
  }, [activeWorkout, workouts]);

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

  const resetAllData = useCallback(async () => {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
    setWorkouts(DEFAULT_WORKOUTS);
    setRoutines(DEFAULT_ROUTINES);
    setExercises(DEFAULT_EXERCISES);
    setPinnedNotes({});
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
