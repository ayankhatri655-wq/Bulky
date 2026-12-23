import { Equipment, Exercise, MuscleGroup, Routine, Workout } from '../types/hevy';
import { BAND_EXERCISES, BAND_ROUTINES } from './bandExercises';
import { CALISTHENICS_EXERCISES, CALISTHENICS_ROUTINES } from './calisthenicsExercises';

export const MUSCLE_GROUP_LABELS: Record<MuscleGroup, string> = {
  chest: 'Chest',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Forearms',
  quadriceps: 'Quadriceps',
  hamstrings: 'Hamstrings',
  glutes: 'Glutes',
  calves: 'Calves',
  abdominals: 'Abdominals',
  lats: 'Lats',
  traps: 'Traps',
  upper_back: 'Upper Back',
  lower_back: 'Lower Back',
  abductors: 'Abductors',
  adductors: 'Adductors',
  full_body: 'Full Body',
  cardio: 'Cardio',
  other: 'Other',
};

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  barbell: 'Barbell',
  dumbbell: 'Dumbbell',
  kettlebell: 'Kettlebell',
  machine: 'Machine',
  plate: 'Plate',
  resistance_band: 'Resistance Band',
  suspension: 'Suspension',
  none: 'Calisthenics',
  other: 'Other',
};

export const DEFAULT_EXERCISES: Exercise[] = [
  // Chest
  {
    id: 'bench-press-barbell',
    name: 'Bench Press (Barbell)',
    primaryMuscle: 'chest',
    secondaryMuscles: ['triceps', 'shoulders'],
    equipment: 'barbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Lie flat on the bench with feet planted firmly on the floor.',
      'Grip the barbell slightly wider than shoulder-width apart.',
      'Lower the bar under control to mid-chest, then press up to lockout.',
    ],
  },
  {
    id: 'incline-bench-press-dumbbell',
    name: 'Incline Bench Press (Dumbbell)',
    primaryMuscle: 'chest',
    secondaryMuscles: ['shoulders', 'triceps'],
    equipment: 'dumbbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Set an adjustable bench to a 30-45 degree incline.',
      'Press dumbbells upward until arms are extended without locking elbows aggressively.',
      'Lower slowly to upper chest level with elbows tucked at ~45 degrees.',
    ],
  },
  {
    id: 'chest-fly-machine',
    name: 'Chest Fly (Machine)',
    primaryMuscle: 'chest',
    secondaryMuscles: ['shoulders'],
    equipment: 'machine',
    exerciseType: 'weight_reps',
    instructions: [
      'Adjust seat height so handles align with mid-chest.',
      'Bring handles together in a wide arc, squeezing the chest at the peak.',
      'Return slowly until you feel a controlled stretch.',
    ],
  },
  {
    id: 'push-up',
    name: 'Push Up',
    primaryMuscle: 'chest',
    secondaryMuscles: ['triceps', 'shoulders', 'abdominals'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Start in a high plank with hands slightly wider than shoulders.',
      'Keep core braced and lower chest toward the floor.',
      'Press back up to full arm extension.',
    ],
  },
  {
    id: 'cable-crossover',
    name: 'Cable Fly Crossovers',
    primaryMuscle: 'chest',
    secondaryMuscles: ['shoulders'],
    equipment: 'machine',
    exerciseType: 'weight_reps',
    instructions: [
      'Set pulleys above shoulder height and step forward into a split stance.',
      'Sweep handles downward and across your midline with a slight elbow bend.',
    ],
  },

  // Back (Lats, Upper Back, Lower Back, Traps)
  {
    id: 'deadlift-barbell',
    name: 'Deadlift (Barbell)',
    primaryMuscle: 'lower_back',
    secondaryMuscles: ['hamstrings', 'glutes', 'traps', 'forearms'],
    equipment: 'barbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Stand with midfoot under the barbell, feet hip-width apart.',
      'Hinge at the hips, grip the bar just outside your knees, brace your core.',
      'Drive through your heels to stand tall, keeping the bar close to your body.',
    ],
  },
  {
    id: 'pull-up',
    name: 'Pull Up',
    primaryMuscle: 'lats',
    secondaryMuscles: ['biceps', 'upper_back', 'forearms'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Grip the bar slightly wider than shoulder-width with palms facing away.',
      'Pull chest toward the bar by driving elbows down.',
      'Lower with control to a full dead hang.',
    ],
  },
  {
    id: 'lat-pulldown-cable',
    name: 'Lat Pulldown (Cable)',
    primaryMuscle: 'lats',
    secondaryMuscles: ['biceps', 'upper_back'],
    equipment: 'machine',
    exerciseType: 'weight_reps',
    instructions: [
      'Lock knees under the pad and grip the bar wide.',
      'Pull the bar down to your upper chest while squeezing your lats.',
      'Control the bar back up to full stretch.',
    ],
  },
  {
    id: 'bent-over-row-barbell',
    name: 'Bent Over Row (Barbell)',
    primaryMuscle: 'upper_back',
    secondaryMuscles: ['lats', 'biceps', 'lower_back'],
    equipment: 'barbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Hinge forward ~45 degrees with a flat back.',
      'Pull the barbell toward your lower ribs, squeezing shoulder blades together.',
      'Lower under control without rounding your spine.',
    ],
  },
  {
    id: 'seated-cable-row',
    name: 'Seated Cable Row',
    primaryMuscle: 'upper_back',
    secondaryMuscles: ['lats', 'biceps'],
    equipment: 'machine',
    exerciseType: 'weight_reps',
    instructions: [
      'Sit upright with feet braced and knees slightly bent.',
      'Pull the handle to your abdomen while keeping shoulders down.',
    ],
  },
  {
    id: 'single-arm-dumbbell-row',
    name: 'Dumbbell Row',
    primaryMuscle: 'lats',
    secondaryMuscles: ['upper_back', 'biceps'],
    equipment: 'dumbbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Brace one knee and hand on a bench, keeping torso parallel to the floor.',
      'Pull the dumbbell toward your hip, then lower smoothly.',
    ],
  },
  {
    id: 'shrug-dumbbell',
    name: 'Shrug (Dumbbell)',
    primaryMuscle: 'traps',
    secondaryMuscles: ['forearms'],
    equipment: 'dumbbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Hold dumbbells at your sides and elevate shoulders straight up toward ears.',
      'Pause briefly at the top and lower slowly.',
    ],
  },

  // Shoulders
  {
    id: 'overhead-press-barbell',
    name: 'Overhead Press (Barbell)',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['triceps', 'upper_back'],
    equipment: 'barbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Unrack the bar at collarbone height, brace your core and glutes.',
      'Press straight overhead until arms are locked out above your midfoot.',
    ],
  },
  {
    id: 'shoulder-press-dumbbell',
    name: 'Shoulder Press (Dumbbell)',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['triceps'],
    equipment: 'dumbbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Sit on an upright bench with dumbbells at ear level.',
      'Press overhead without clanking weights together, then lower slowly.',
    ],
  },
  {
    id: 'lateral-raise-dumbbell',
    name: 'Lateral Raise (Dumbbell)',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['traps'],
    equipment: 'dumbbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Stand tall with dumbbells at your sides and a slight bend in elbows.',
      'Raise arms out to the sides up to shoulder height, leading with elbows.',
    ],
  },
  {
    id: 'face-pull-cable',
    name: 'Face Pull',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['upper_back', 'traps'],
    equipment: 'machine',
    exerciseType: 'weight_reps',
    instructions: [
      'Set rope attachment at upper-chest height.',
      'Pull rope toward your forehead while externally rotating shoulders.',
    ],
  },

  // Biceps & Triceps & Forearms
  {
    id: 'bicep-curl-barbell',
    name: 'Bicep Curl (Barbell)',
    primaryMuscle: 'biceps',
    secondaryMuscles: ['forearms'],
    equipment: 'barbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Stand with elbows pinned to your sides.',
      'Curl the barbell up without swinging your torso, then lower slowly.',
    ],
  },
  {
    id: 'hammer-curl-dumbbell',
    name: 'Hammer Curl (Dumbbell)',
    primaryMuscle: 'biceps',
    secondaryMuscles: ['forearms'],
    equipment: 'dumbbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Hold dumbbells with a neutral (palms-in) grip.',
      'Curl up while keeping wrists neutral and elbows stationary.',
    ],
  },
  {
    id: 'incline-dumbbell-curl',
    name: 'Incline Bicep Curl (Dumbbell)',
    primaryMuscle: 'biceps',
    secondaryMuscles: ['forearms'],
    equipment: 'dumbbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Sit back on a 45-degree incline bench with arms hanging straight down.',
      'Curl dumbbells up while keeping upper arms perpendicular to the floor.',
    ],
  },
  {
    id: 'triceps-pushdown-cable',
    name: 'Triceps Rope Pushdown',
    primaryMuscle: 'triceps',
    secondaryMuscles: [],
    equipment: 'machine',
    exerciseType: 'weight_reps',
    instructions: [
      'Pin elbows to your sides and press the rope downward.',
      'Split the rope ends apart at the bottom for full triceps contraction.',
    ],
  },
  {
    id: 'skullcrusher-barbell',
    name: 'Skullcrusher (EZ Bar / Barbell)',
    primaryMuscle: 'triceps',
    secondaryMuscles: ['forearms'],
    equipment: 'barbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Lie on a flat bench with arms extended above your shoulders.',
      'Bend at the elbows to lower the bar toward your forehead, then extend back up.',
    ],
  },
  {
    id: 'triceps-dip',
    name: 'Triceps Dip',
    primaryMuscle: 'triceps',
    secondaryMuscles: ['chest', 'shoulders'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Support yourself on parallel bars with an upright torso.',
      'Lower until upper arms are parallel to the floor, then press up.',
    ],
  },
  {
    id: 'wrist-curl-dumbbell',
    name: 'Wrist Curl (Dumbbell)',
    primaryMuscle: 'forearms',
    secondaryMuscles: [],
    equipment: 'dumbbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Rest forearms on a bench with wrists hanging over the edge.',
      'Curl dumbbells upward using only your wrists.',
    ],
  },

  // Legs (Quadriceps, Hamstrings, Glutes, Calves, Adductors, Abductors)
  {
    id: 'squat-barbell',
    name: 'Squat (Barbell)',
    primaryMuscle: 'quadriceps',
    secondaryMuscles: ['glutes', 'hamstrings', 'lower_back'],
    equipment: 'barbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Rest the barbell across your upper traps, feet shoulder-width apart.',
      'Brace your core, sit hips back and down until thighs are at least parallel.',
      'Drive through your midfoot back to standing.',
    ],
  },
  {
    id: 'leg-press-machine',
    name: 'Leg Press (Machine)',
    primaryMuscle: 'quadriceps',
    secondaryMuscles: ['glutes', 'hamstrings'],
    equipment: 'machine',
    exerciseType: 'weight_reps',
    instructions: [
      'Place feet shoulder-width apart on the sled.',
      'Lower until knees reach ~90 degrees without lifting your lower back.',
      'Press up without locking knees hard.',
    ],
  },
  {
    id: 'leg-extension-machine',
    name: 'Leg Extension (Machine)',
    primaryMuscle: 'quadriceps',
    secondaryMuscles: [],
    equipment: 'machine',
    exerciseType: 'weight_reps',
    instructions: [
      'Align knee joint with the machine pivot point.',
      'Extend legs fully, pause at the top, and lower with control.',
    ],
  },
  {
    id: 'romanian-deadlift-barbell',
    name: 'Romanian Deadlift (Barbell)',
    primaryMuscle: 'hamstrings',
    secondaryMuscles: ['glutes', 'lower_back'],
    equipment: 'barbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Start standing with a slight bend in the knees.',
      'Push hips straight back while sliding the bar down your thighs.',
      'Stop when you feel a deep hamstring stretch, then drive hips forward.',
    ],
  },
  {
    id: 'lying-leg-curl-machine',
    name: 'Lying Leg Curl (Machine)',
    primaryMuscle: 'hamstrings',
    secondaryMuscles: ['calves'],
    equipment: 'machine',
    exerciseType: 'weight_reps',
    instructions: [
      'Lie face down with the pad resting just above your heels.',
      'Curl heels toward glutes, then lower slowly.',
    ],
  },
  {
    id: 'bulgarian-split-squat',
    name: 'Bulgarian Split Squat',
    primaryMuscle: 'quadriceps',
    secondaryMuscles: ['glutes', 'hamstrings'],
    equipment: 'dumbbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Rest rear foot on a bench behind you, holding dumbbells at your sides.',
      'Lower back knee toward the floor, then drive through front heel.',
    ],
  },
  {
    id: 'hip-thrust-barbell',
    name: 'Hip Thrust (Barbell)',
    primaryMuscle: 'glutes',
    secondaryMuscles: ['hamstrings'],
    equipment: 'barbell',
    exerciseType: 'weight_reps',
    instructions: [
      'Rest upper back on a bench with a padded barbell across your hips.',
      'Drive through heels to lift hips until torso is parallel to the floor.',
    ],
  },
  {
    id: 'standing-calf-raise',
    name: 'Standing Calf Raise',
    primaryMuscle: 'calves',
    secondaryMuscles: [],
    equipment: 'machine',
    exerciseType: 'weight_reps',
    instructions: [
      'Place balls of feet on the platform and lower heels for a full stretch.',
      'Press up onto your toes and pause at peak contraction.',
    ],
  },
  {
    id: 'hip-abduction-machine',
    name: 'Hip Abduction (Machine)',
    primaryMuscle: 'abductors',
    secondaryMuscles: ['glutes'],
    equipment: 'machine',
    exerciseType: 'weight_reps',
    instructions: [
      'Sit upright with outer thighs against the pads.',
      'Push knees outward, pause, and return smoothly.',
    ],
  },
  {
    id: 'hip-adduction-machine',
    name: 'Hip Adduction (Machine)',
    primaryMuscle: 'adductors',
    secondaryMuscles: [],
    equipment: 'machine',
    exerciseType: 'weight_reps',
    instructions: [
      'Sit upright with inner thighs against the pads.',
      'Squeeze knees together under control.',
    ],
  },

  // Core / Abdominals
  {
    id: 'hanging-leg-raise',
    name: 'Hanging Leg Raise',
    primaryMuscle: 'abdominals',
    secondaryMuscles: ['forearms'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Hang from a pull-up bar with straight arms.',
      'Curl pelvis upward and raise legs to horizontal or higher.',
    ],
  },
  {
    id: 'cable-crunch',
    name: 'Cable Crunch',
    primaryMuscle: 'abdominals',
    secondaryMuscles: [],
    equipment: 'machine',
    exerciseType: 'weight_reps',
    instructions: [
      'Kneel below a high pulley holding the rope beside your head.',
      'Flex your spine downward, bringing elbows toward your thighs.',
    ],
  },
  {
    id: 'plank',
    name: 'Plank',
    primaryMuscle: 'abdominals',
    secondaryMuscles: ['shoulders', 'lower_back'],
    equipment: 'none',
    exerciseType: 'duration',
    instructions: [
      'Support yourself on forearms and toes in a straight line.',
      'Brace abs and glutes without letting hips sag.',
    ],
  },

  // Kettlebell / Full Body / Cardio
  {
    id: 'kettlebell-swing',
    name: 'Kettlebell Swing',
    primaryMuscle: 'full_body',
    secondaryMuscles: ['glutes', 'hamstrings', 'lower_back'],
    equipment: 'kettlebell',
    exerciseType: 'weight_reps',
    instructions: [
      'Hinge at the hips and hike the kettlebell between your legs.',
      'Snap hips forward explosively to swing the bell to chest height.',
    ],
  },
  {
    id: 'treadmill-run',
    name: 'Running (Treadmill)',
    primaryMuscle: 'cardio',
    secondaryMuscles: ['quadriceps', 'calves'],
    equipment: 'machine',
    exerciseType: 'distance_duration',
    instructions: ['Maintain an upright posture and steady breathing cadence.'],
  },
  ...BAND_EXERCISES,
  ...CALISTHENICS_EXERCISES,
];

export const DEFAULT_ROUTINES: Routine[] = [
  ...BAND_ROUTINES,
  ...CALISTHENICS_ROUTINES,
  {
    id: 'routine-push',
    title: 'Push Day (Chest, Shoulders, Triceps)',
    folder: 'PPL Split',
    notes: 'Focus on controlled eccentrics and full range of motion.',
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    exercises: [
      {
        id: 're-1',
        exerciseId: 'bench-press-barbell',
        restSeconds: 120,
        sets: [
          { id: 'rs-1', type: 'warmup', targetWeight: 40, targetReps: 10 },
          { id: 'rs-2', type: 'normal', targetWeight: 70, targetReps: 8 },
          { id: 'rs-3', type: 'normal', targetWeight: 70, targetReps: 8 },
          { id: 'rs-4', type: 'normal', targetWeight: 70, targetReps: 8 },
        ],
      },
      {
        id: 're-2',
        exerciseId: 'incline-bench-press-dumbbell',
        restSeconds: 90,
        sets: [
          { id: 'rs-5', type: 'normal', targetWeight: 24, targetReps: 10 },
          { id: 'rs-6', type: 'normal', targetWeight: 24, targetReps: 10 },
          { id: 'rs-7', type: 'normal', targetWeight: 24, targetReps: 10 },
        ],
      },
      {
        id: 're-3',
        exerciseId: 'lateral-raise-dumbbell',
        restSeconds: 60,
        sets: [
          { id: 'rs-8', type: 'normal', targetWeight: 10, targetReps: 15 },
          { id: 'rs-9', type: 'normal', targetWeight: 10, targetReps: 15 },
          { id: 'rs-10', type: 'dropset', targetWeight: 8, targetReps: 15 },
        ],
      },
      {
        id: 're-4',
        exerciseId: 'triceps-pushdown-cable',
        restSeconds: 60,
        sets: [
          { id: 'rs-11', type: 'normal', targetWeight: 25, targetReps: 12 },
          { id: 'rs-12', type: 'normal', targetWeight: 25, targetReps: 12 },
          { id: 'rs-13', type: 'failure', targetWeight: 25, targetReps: 12 },
        ],
      },
    ],
  },
  {
    id: 'routine-pull',
    title: 'Pull Day (Back & Biceps)',
    folder: 'PPL Split',
    notes: 'Lead pulls with elbows, pause at peak contraction.',
    updatedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    exercises: [
      {
        id: 're-5',
        exerciseId: 'lat-pulldown-cable',
        restSeconds: 90,
        sets: [
          { id: 'rs-14', type: 'warmup', targetWeight: 35, targetReps: 12 },
          { id: 'rs-15', type: 'normal', targetWeight: 55, targetReps: 10 },
          { id: 'rs-16', type: 'normal', targetWeight: 55, targetReps: 10 },
          { id: 'rs-17', type: 'normal', targetWeight: 55, targetReps: 10 },
        ],
      },
      {
        id: 're-6',
        exerciseId: 'seated-cable-row',
        restSeconds: 90,
        sets: [
          { id: 'rs-18', type: 'normal', targetWeight: 50, targetReps: 10 },
          { id: 'rs-19', type: 'normal', targetWeight: 50, targetReps: 10 },
          { id: 'rs-20', type: 'normal', targetWeight: 50, targetReps: 10 },
        ],
      },
      {
        id: 're-7',
        exerciseId: 'face-pull-cable',
        restSeconds: 60,
        sets: [
          { id: 'rs-21', type: 'normal', targetWeight: 20, targetReps: 15 },
          { id: 'rs-22', type: 'normal', targetWeight: 20, targetReps: 15 },
        ],
      },
      {
        id: 're-8',
        exerciseId: 'hammer-curl-dumbbell',
        restSeconds: 60,
        sets: [
          { id: 'rs-23', type: 'normal', targetWeight: 14, targetReps: 12 },
          { id: 'rs-24', type: 'normal', targetWeight: 14, targetReps: 12 },
        ],
      },
    ],
  },
  {
    id: 'routine-legs',
    title: 'Leg Day (Quads, Hamstrings, Calves)',
    folder: 'PPL Split',
    updatedAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    exercises: [
      {
        id: 're-9',
        exerciseId: 'squat-barbell',
        restSeconds: 150,
        sets: [
          { id: 'rs-25', type: 'warmup', targetWeight: 50, targetReps: 8 },
          { id: 'rs-26', type: 'normal', targetWeight: 90, targetReps: 6 },
          { id: 'rs-27', type: 'normal', targetWeight: 90, targetReps: 6 },
          { id: 'rs-28', type: 'normal', targetWeight: 90, targetReps: 6 },
        ],
      },
      {
        id: 're-10',
        exerciseId: 'romanian-deadlift-barbell',
        restSeconds: 120,
        sets: [
          { id: 'rs-29', type: 'normal', targetWeight: 70, targetReps: 10 },
          { id: 'rs-30', type: 'normal', targetWeight: 70, targetReps: 10 },
          { id: 'rs-31', type: 'normal', targetWeight: 70, targetReps: 10 },
        ],
      },
      {
        id: 're-11',
        exerciseId: 'standing-calf-raise',
        restSeconds: 60,
        sets: [
          { id: 'rs-32', type: 'normal', targetWeight: 60, targetReps: 15 },
          { id: 'rs-33', type: 'normal', targetWeight: 60, targetReps: 15 },
        ],
      },
    ],
  },
];

const now = Date.now();
const day = 86400000;

export const DEFAULT_WORKOUTS: Workout[] = [
  {
    id: 'w-sample-1',
    title: 'Push Day (Chest, Shoulders, Triceps)',
    routineId: 'routine-push',
    startedAt: new Date(now - day * 1 - 3600000).toISOString(),
    endedAt: new Date(now - day * 1).toISOString(),
    durationSeconds: 3420,
    notes: 'Felt strong on bench press today.',
    exercises: [
      {
        id: 'we-1',
        exerciseId: 'bench-press-barbell',
        sets: [
          { id: 'ws-1', type: 'warmup', weight: 40, reps: 10, completed: true },
          { id: 'ws-2', type: 'normal', weight: 70, reps: 8, completed: true },
          { id: 'ws-3', type: 'normal', weight: 72.5, reps: 8, completed: true, isPR: true },
          { id: 'ws-4', type: 'normal', weight: 72.5, reps: 7, completed: true },
        ],
      },
      {
        id: 'we-2',
        exerciseId: 'incline-bench-press-dumbbell',
        sets: [
          { id: 'ws-5', type: 'normal', weight: 24, reps: 10, completed: true },
          { id: 'ws-6', type: 'normal', weight: 24, reps: 10, completed: true },
          { id: 'ws-7', type: 'normal', weight: 24, reps: 9, completed: true },
        ],
      },
      {
        id: 'we-3',
        exerciseId: 'lateral-raise-dumbbell',
        sets: [
          { id: 'ws-8', type: 'normal', weight: 10, reps: 15, completed: true },
          { id: 'ws-9', type: 'normal', weight: 10, reps: 15, completed: true },
        ],
      },
    ],
  },
  {
    id: 'w-sample-2',
    title: 'Pull Day (Back & Biceps)',
    routineId: 'routine-pull',
    startedAt: new Date(now - day * 3 - 3100000).toISOString(),
    endedAt: new Date(now - day * 3).toISOString(),
    durationSeconds: 3100,
    exercises: [
      {
        id: 'we-4',
        exerciseId: 'lat-pulldown-cable',
        sets: [
          { id: 'ws-10', type: 'warmup', weight: 35, reps: 12, completed: true },
          { id: 'ws-11', type: 'normal', weight: 55, reps: 10, completed: true },
          { id: 'ws-12', type: 'normal', weight: 55, reps: 10, completed: true, isPR: true },
        ],
      },
      {
        id: 'we-5',
        exerciseId: 'seated-cable-row',
        sets: [
          { id: 'ws-13', type: 'normal', weight: 50, reps: 10, completed: true },
          { id: 'ws-14', type: 'normal', weight: 50, reps: 10, completed: true },
        ],
      },
    ],
  },
  {
    id: 'w-sample-3',
    title: 'Leg Day (Quads, Hamstrings, Calves)',
    routineId: 'routine-legs',
    startedAt: new Date(now - day * 5 - 3900000).toISOString(),
    endedAt: new Date(now - day * 5).toISOString(),
    durationSeconds: 3900,
    exercises: [
      {
        id: 'we-6',
        exerciseId: 'squat-barbell',
        sets: [
          { id: 'ws-15', type: 'warmup', weight: 50, reps: 8, completed: true },
          { id: 'ws-16', type: 'normal', weight: 90, reps: 6, completed: true, isPR: true },
          { id: 'ws-17', type: 'normal', weight: 90, reps: 6, completed: true },
        ],
      },
      {
        id: 'we-7',
        exerciseId: 'romanian-deadlift-barbell',
        sets: [
          { id: 'ws-18', type: 'normal', weight: 70, reps: 10, completed: true },
          { id: 'ws-19', type: 'normal', weight: 70, reps: 10, completed: true },
        ],
      },
    ],
  },
  {
    id: 'w-sample-4',
    title: 'Strength Upper (Bench & OHP)',
    startedAt: new Date(now - day * 12 - 3600000).toISOString(),
    endedAt: new Date(now - day * 12).toISOString(),
    durationSeconds: 3500,
    exercises: [
      {
        id: 'we-8',
        exerciseId: 'bench-press-barbell',
        sets: [
          { id: 'ws-20', type: 'normal', weight: 67.5, reps: 8, completed: true },
          { id: 'ws-21', type: 'normal', weight: 70, reps: 7, completed: true },
        ],
      },
      {
        id: 'we-9',
        exerciseId: 'overhead-press-barbell',
        sets: [
          { id: 'ws-22', type: 'normal', weight: 45, reps: 8, completed: true, isPR: true },
          { id: 'ws-23', type: 'normal', weight: 45, reps: 7, completed: true },
        ],
      },
    ],
  },
  {
    id: 'w-sample-5',
    title: 'Heavy Pull & Squat',
    startedAt: new Date(now - day * 21 - 4000000).toISOString(),
    endedAt: new Date(now - day * 21).toISOString(),
    durationSeconds: 4000,
    exercises: [
      {
        id: 'we-10',
        exerciseId: 'deadlift-barbell',
        sets: [
          { id: 'ws-24', type: 'warmup', weight: 60, reps: 6, completed: true },
          { id: 'ws-25', type: 'normal', weight: 110, reps: 5, completed: true, isPR: true },
          { id: 'ws-26', type: 'normal', weight: 110, reps: 5, completed: true },
        ],
      },
      {
        id: 'we-11',
        exerciseId: 'squat-barbell',
        sets: [
          { id: 'ws-27', type: 'normal', weight: 85, reps: 6, completed: true },
          { id: 'ws-28', type: 'normal', weight: 85, reps: 6, completed: true },
        ],
      },
    ],
  },
];
