export type MuscleGroup =
  | 'chest'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'quadriceps'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'abdominals'
  | 'lats'
  | 'traps'
  | 'upper_back'
  | 'lower_back'
  | 'abductors'
  | 'adductors'
  | 'full_body'
  | 'cardio'
  | 'other';

export type Equipment =
  | 'barbell'
  | 'dumbbell'
  | 'kettlebell'
  | 'machine'
  | 'plate'
  | 'resistance_band'
  | 'suspension'
  | 'none'
  | 'other';

export type ExerciseType =
  | 'weight_reps'
  | 'bodyweight_reps'
  | 'weighted_bodyweight'
  | 'assisted_bodyweight'
  | 'duration'
  | 'distance_duration';

export type SetType = 'normal' | 'warmup' | 'failure' | 'dropset';

export type BandColor = 'yellow' | 'red' | 'green' | 'blue' | 'black';

export type WeightUnit = 'kg' | 'lbs';

export type ThemeMode = 'dark' | 'light';

export type AccentTheme = 'blue' | 'emerald' | 'crimson' | 'amber' | 'violet' | 'cyan';

export type CalisthenicsLevel = 'beginner' | 'intermediate' | 'advanced' | 'elite' | 'special';

export interface Exercise {
  id: string;
  name: string;
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  equipment: Equipment;
  exerciseType: ExerciseType;
  instructions: string[];
  calisthenicsLevel?: CalisthenicsLevel;
  isCustom?: boolean;
}

export interface WorkoutSet {
  id: string;
  type: SetType;
  weight: number | null; // stored in kg internally (or estimated kg for bands)
  reps: number | null;
  bandColors?: BandColor[];
  bandResistance?: string; // e.g. "25-65 lbs" or custom resistance label
  durationSeconds?: number | null;
  distanceMeters?: number | null;
  rpe?: number | null;
  completed: boolean;
  isPR?: boolean;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  notes?: string;
  restSeconds?: number;
  sets: WorkoutSet[];
}

export interface Workout {
  id: string;
  title: string;
  notes?: string;
  photos?: string[];
  startedAt: string; // ISO string
  endedAt: string; // ISO string
  durationSeconds: number;
  exercises: WorkoutExercise[];
  routineId?: string;
}

export interface ActiveWorkout {
  id: string;
  title: string;
  notes: string;
  photos?: string[];
  startedAt: string;
  exercises: WorkoutExercise[];
  routineId?: string;
}

export interface RoutineExercise {
  id: string;
  exerciseId: string;
  notes?: string;
  restSeconds?: number;
  sets: Array<{
    id: string;
    type: SetType;
    targetWeight: number | null;
    targetReps: number | null;
    bandColors?: BandColor[];
  }>;
}

export interface Routine {
  id: string;
  title: string;
  folder?: string;
  notes?: string;
  exercises: RoutineExercise[];
  updatedAt: string;
}

export type WidgetTypeId =
  | 'daily_activity'
  | 'quick_start'
  | 'workout_timer'
  | 'streak'
  | 'set_tracker'
  | 'weekly_goal'
  | 'muscle_recovery'
  | 'prs'
  | 'weight'
  | 'workout_schedule'
  | 'volume'
  | 'last_workout';

export interface WidgetInstanceOverride {
  theme?: 'auto' | 'dark' | 'light';
  accentColor?: string;
  showLabels?: boolean;
}

export interface UserSettings {
  name: string;
  username: string;
  bio: string;
  avatarUri?: string;
  weightUnit: WeightUnit;
  defaultRestSeconds: number;
  theme: ThemeMode;
  accentTheme: AccentTheme;
  weeklyGoalWorkouts: number;
  cloudSyncEnabled?: boolean;
  stepSyncEnabled?: boolean;
  dailyStepsGoal?: number;
  widgetTheme?: 'auto' | 'dark' | 'light';
  widgetAccentColor?: string;
  widgetShowLabels?: boolean;
  widgetOverrides?: Partial<Record<WidgetTypeId, WidgetInstanceOverride>>;
  dailyCalorieGoal?: number;
  dailyProteinGoal?: number;
  dailyCarbsGoal?: number;
  dailyFatGoal?: number;
}

export interface ExercisePR {
  bestWeightKg: number;
  best1RMKg: number;
  bestSetVolumeKg: number;
  bestReps: number;
}

export interface BodyMeasurement {
  id: string;
  recordedAt: string; // ISO string
  weightKg?: number | null;
  bodyFatPct?: number | null;
  chestCm?: number | null;
  waistCm?: number | null;
  hipsCm?: number | null;
  armsCm?: number | null;
  thighsCm?: number | null;
  notes?: string;
}

export interface ProgressPhoto {
  id: string;
  takenAt: string; // ISO string
  uri: string;
  weightKg?: number | null;
  label?: string;
  notes?: string;
  workoutId?: string;
  workoutTitle?: string;
  volumeKg?: number;
  exercisesSummary?: string;
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type FoodCategory =
  | 'indian'
  | 'protein'
  | 'grains'
  | 'dairy'
  | 'fruits'
  | 'vegetables'
  | 'snacks'
  | 'beverages'
  | 'supplements';

export interface FoodItem {
  id: string;
  name: string;
  category: FoodCategory;
  servingLabel: string;
  servingGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  isCustom?: boolean;
}

export interface MealEntry {
  id: string;
  dateKey: string; // YYYY-MM-DD
  mealType: MealType;
  foodId: string;
  foodName: string;
  servingLabel: string;
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  loggedAt: string;
}
