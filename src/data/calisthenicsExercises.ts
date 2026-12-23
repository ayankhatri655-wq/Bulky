import { Exercise, Routine } from '../types/hevy';
import {
  CALISTHENICS_MORE_EXERCISES,
  CALISTHENICS_MORE_ROUTINES,
} from './calisthenicsAdvancedExercises';

const makeBwSets = (count: number, reps: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: `crs-${i}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'normal' as const,
    targetWeight: null,
    targetReps: reps,
  }));

const BEGINNER_CALISTHENICS_EXERCISES: Exercise[] = [
  // BEGINNER — PUSH
  {
    id: 'cal-wall-pushups',
    name: 'Wall Push-ups',
    primaryMuscle: 'chest',
    secondaryMuscles: ['shoulders', 'triceps'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Stand facing a wall at arm’s length and place palms flat at chest height.',
      'Bend elbows to bring your chest toward the wall while keeping your body straight.',
      'Press back to the starting position.',
    ],
  },
  {
    id: 'cal-incline-pushups',
    name: 'Incline Push-ups',
    primaryMuscle: 'chest',
    secondaryMuscles: ['shoulders', 'triceps'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Place hands on an elevated surface (bench, box, or counter) shoulder-width apart.',
      'Lower your chest to the edge with elbows tucked at ~45 degrees.',
      'Press back up to full arm extension.',
    ],
  },
  {
    id: 'cal-knee-pushups',
    name: 'Knee Push-ups',
    primaryMuscle: 'chest',
    secondaryMuscles: ['triceps', 'shoulders'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Start in a modified plank with knees on the floor and core braced.',
      'Lower your chest until it hovers just above the ground.',
      'Push through your palms back up.',
    ],
  },
  {
    id: 'cal-standard-pushups',
    name: 'Standard Push-ups',
    primaryMuscle: 'chest',
    secondaryMuscles: ['triceps', 'shoulders', 'abdominals'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Set hands slightly wider than shoulders in a rigid high plank.',
      'Lower chest to the floor under control without letting hips sag.',
      'Drive through the floor to lock out.',
    ],
  },
  {
    id: 'cal-wide-pushups',
    name: 'Wide Push-ups',
    primaryMuscle: 'chest',
    secondaryMuscles: ['shoulders', 'triceps'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Place hands wider than shoulder-width to emphasize the outer chest.',
      'Lower chest smoothly toward the floor, then press back up.',
    ],
  },
  {
    id: 'cal-close-grip-pushups',
    name: 'Close-Grip Push-ups',
    primaryMuscle: 'triceps',
    secondaryMuscles: ['chest', 'shoulders'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Place hands just inside shoulder-width with elbows tucked close to your ribs.',
      'Lower chest to hands and press up squeezing the triceps.',
    ],
  },
  {
    id: 'cal-assisted-pike-pushups',
    name: 'Assisted Pike Push-ups',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['triceps', 'upper_back'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Form an inverted V with knees slightly bent or hands elevated.',
      'Lower the top of your head forward between your hands, then press back up.',
    ],
  },
  {
    id: 'cal-incline-diamond-pushups',
    name: 'Incline Diamond Push-ups',
    primaryMuscle: 'triceps',
    secondaryMuscles: ['chest', 'shoulders'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Form a diamond with thumbs and index fingers on an elevated bench.',
      'Lower chest to your hands keeping elbows close, then press up.',
    ],
  },
  {
    id: 'cal-shoulder-taps',
    name: 'Shoulder Taps',
    primaryMuscle: 'abdominals',
    secondaryMuscles: ['shoulders', 'chest'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Hold a high plank with feet slightly wider than hip-width.',
      'Tap one shoulder with the opposite hand without rotating your hips.',
    ],
  },
  {
    id: 'cal-wall-shoulder-press',
    name: 'Wall Shoulder Press',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['triceps', 'traps'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Lean in a pike or angled handstand against a wall.',
      'Bend elbows to lower head smoothly, then press overhead.',
    ],
  },

  // BEGINNER — PULL
  {
    id: 'cal-scapular-pullups',
    name: 'Scapular Pull-ups',
    primaryMuscle: 'upper_back',
    secondaryMuscles: ['lats', 'traps'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Hang from a pull-up bar with completely straight arms.',
      'Depress and retract your shoulder blades to lift your body a few inches without bending elbows.',
    ],
  },
  {
    id: 'cal-dead-hangs',
    name: 'Dead Hangs',
    primaryMuscle: 'forearms',
    secondaryMuscles: ['lats', 'shoulders'],
    equipment: 'none',
    exerciseType: 'duration',
    instructions: [
      'Grip a pull-up bar firmly with an overhand grip and hang with straight arms.',
      'Keep shoulders packed slightly down and hold for target seconds.',
    ],
  },
  {
    id: 'cal-assisted-pullups',
    name: 'Assisted Pull-ups',
    primaryMuscle: 'lats',
    secondaryMuscles: ['biceps', 'upper_back'],
    equipment: 'none',
    exerciseType: 'assisted_bodyweight',
    instructions: [
      'Use a resistance band or foot support under the bar.',
      'Pull chest toward the bar driving elbows down, then lower with control.',
    ],
  },
  {
    id: 'cal-australian-rows',
    name: 'Australian Rows',
    primaryMuscle: 'upper_back',
    secondaryMuscles: ['lats', 'biceps'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Hang underneath a low bar or rings with body straight and heels on the floor.',
      'Pull your chest to the bar while squeezing shoulder blades together.',
    ],
  },
  {
    id: 'cal-assisted-chinups',
    name: 'Assisted Chin-ups',
    primaryMuscle: 'biceps',
    secondaryMuscles: ['lats', 'upper_back'],
    equipment: 'none',
    exerciseType: 'assisted_bodyweight',
    instructions: [
      'Grip the bar with palms facing toward you (supinated) using light assistance.',
      'Pull chin over the bar and lower slowly to full extension.',
    ],
  },

  // BEGINNER — CORE & ABS
  {
    id: 'cal-forearm-plank',
    name: 'Forearm Plank',
    primaryMuscle: 'abdominals',
    secondaryMuscles: ['lower_back', 'shoulders'],
    equipment: 'none',
    exerciseType: 'duration',
    instructions: [
      'Rest on forearms and toes with elbows directly under shoulders.',
      'Brace abs and glutes in a straight line without sagging hips.',
    ],
  },
  {
    id: 'cal-high-plank',
    name: 'High Plank',
    primaryMuscle: 'abdominals',
    secondaryMuscles: ['shoulders', 'chest'],
    equipment: 'none',
    exerciseType: 'duration',
    instructions: [
      'Hold the top of a push-up position with hands under shoulders.',
      'Keep core tight and spine neutral.',
    ],
  },
  {
    id: 'cal-knee-plank',
    name: 'Knee Plank',
    primaryMuscle: 'abdominals',
    secondaryMuscles: ['lower_back'],
    equipment: 'none',
    exerciseType: 'duration',
    instructions: [
      'Hold a forearm plank resting on your knees instead of toes.',
      'Keep torso straight from head to knees.',
    ],
  },
  {
    id: 'cal-dead-bug',
    name: 'Dead Bug',
    primaryMuscle: 'abdominals',
    secondaryMuscles: ['lower_back'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Lie on your back with arms straight up and knees bent at 90 degrees.',
      'Extend opposite arm and leg slowly while pressing lower back into the floor.',
    ],
  },
  {
    id: 'cal-bird-dog',
    name: 'Bird Dog',
    primaryMuscle: 'lower_back',
    secondaryMuscles: ['abdominals', 'glutes'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Start on all fours with hands under shoulders and knees under hips.',
      'Extend opposite arm and leg straight out, pause, and return.',
    ],
  },
  {
    id: 'cal-crunches',
    name: 'Crunches',
    primaryMuscle: 'abdominals',
    secondaryMuscles: [],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Lie on your back with knees bent and feet flat.',
      'Curl shoulder blades off the floor by contracting your abs, then lower smoothly.',
    ],
  },
  {
    id: 'cal-reverse-crunches',
    name: 'Reverse Crunches',
    primaryMuscle: 'abdominals',
    secondaryMuscles: [],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Lie on your back with knees bent and lifted.',
      'Curl hips slightly off the floor bringing knees toward chest, then lower slowly.',
    ],
  },
  {
    id: 'cal-bent-knee-leg-raises',
    name: 'Bent-Knee Leg Raises',
    primaryMuscle: 'abdominals',
    secondaryMuscles: ['forearms'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Hang from a bar or lie flat and raise bent knees toward your chest.',
      'Lower under control without swinging.',
    ],
  },
  {
    id: 'cal-heel-touches',
    name: 'Heel Touches',
    primaryMuscle: 'abdominals',
    secondaryMuscles: [],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Lie on your back with knees bent and shoulders slightly lifted.',
      'Crunch side-to-side to tap each heel alternately.',
    ],
  },

  // BEGINNER — LEGS & GLUTES
  {
    id: 'cal-bodyweight-squats',
    name: 'Bodyweight Squats',
    primaryMuscle: 'quadriceps',
    secondaryMuscles: ['glutes', 'hamstrings'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Stand with feet shoulder-width apart and chest tall.',
      'Sit hips back and down until thighs are parallel, then drive back up.',
    ],
  },
  {
    id: 'cal-chair-squats',
    name: 'Chair Squats',
    primaryMuscle: 'quadriceps',
    secondaryMuscles: ['glutes'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Stand in front of a chair, lower hips until you lightly tap the seat, then stand back up.',
    ],
  },
  {
    id: 'cal-wall-sit',
    name: 'Wall Sit',
    primaryMuscle: 'quadriceps',
    secondaryMuscles: ['glutes', 'calves'],
    equipment: 'none',
    exerciseType: 'duration',
    instructions: [
      'Press your back flat against a wall and slide down until knees are at 90 degrees.',
      'Hold steady for target seconds.',
    ],
  },
  {
    id: 'cal-reverse-lunges',
    name: 'Reverse Lunges',
    primaryMuscle: 'quadriceps',
    secondaryMuscles: ['glutes', 'hamstrings'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Step one foot backward and lower the back knee toward the floor.',
      'Drive through your front heel to return to standing.',
    ],
  },
  {
    id: 'cal-forward-lunges',
    name: 'Forward Lunges',
    primaryMuscle: 'quadriceps',
    secondaryMuscles: ['glutes', 'hamstrings'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Step one foot forward and lower until both knees reach ~90 degrees.',
      'Push back off the front foot to the start.',
    ],
  },
  {
    id: 'cal-glute-bridges',
    name: 'Glute Bridges',
    primaryMuscle: 'glutes',
    secondaryMuscles: ['hamstrings', 'lower_back'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Lie on your back with knees bent and heels near glutes.',
      'Drive through heels to lift hips until torso and thighs align, squeezing glutes.',
    ],
  },
  {
    id: 'cal-calf-raises',
    name: 'Calf Raises',
    primaryMuscle: 'calves',
    secondaryMuscles: [],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Stand tall on a flat floor or step edge.',
      'Press up onto the balls of your feet, pause at the top, and lower slowly.',
    ],
  },
  {
    id: 'cal-step-ups',
    name: 'Step-ups',
    primaryMuscle: 'quadriceps',
    secondaryMuscles: ['glutes', 'hamstrings'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Place one foot firmly onto a sturdy box or step.',
      'Drive through the elevated foot to stand tall, then step down slowly.',
    ],
  },
  {
    id: 'cal-standing-hip-abduction',
    name: 'Standing Hip Abduction',
    primaryMuscle: 'abductors',
    secondaryMuscles: ['glutes'],
    equipment: 'none',
    exerciseType: 'bodyweight_reps',
    instructions: [
      'Stand tall holding a wall or chair for balance.',
      'Lift one straight leg out to the side, squeeze outer glute, and lower smoothly.',
    ],
  },
];

export const CALISTHENICS_EXERCISES: Exercise[] = [
  ...BEGINNER_CALISTHENICS_EXERCISES.map((item) => ({
    ...item,
    calisthenicsLevel: 'beginner' as const,
  })),
  ...CALISTHENICS_MORE_EXERCISES,
];

export const CALISTHENICS_ROUTINES: Routine[] = [
  {
    id: 'cal-beginner-push',
    title: 'Calisthenics · Beginner Push',
    folder: 'Calisthenics',
    notes: 'Beginner calisthenics push progression (chest, shoulders, triceps).',
    updatedAt: new Date().toISOString(),
    exercises: [
      { id: 'cp-1', exerciseId: 'cal-incline-pushups', restSeconds: 60, sets: makeBwSets(3, 12) },
      { id: 'cp-2', exerciseId: 'cal-standard-pushups', restSeconds: 90, sets: makeBwSets(3, 10) },
      { id: 'cp-3', exerciseId: 'cal-close-grip-pushups', restSeconds: 60, sets: makeBwSets(3, 10) },
      { id: 'cp-4', exerciseId: 'cal-assisted-pike-pushups', restSeconds: 60, sets: makeBwSets(3, 8) },
      { id: 'cp-5', exerciseId: 'cal-shoulder-taps', restSeconds: 45, sets: makeBwSets(3, 16) },
    ],
  },
  {
    id: 'cal-beginner-pull',
    title: 'Calisthenics · Beginner Pull',
    folder: 'Calisthenics',
    notes: 'Beginner calisthenics pull & grip foundation.',
    updatedAt: new Date().toISOString(),
    exercises: [
      { id: 'cpl-1', exerciseId: 'cal-scapular-pullups', restSeconds: 60, sets: makeBwSets(3, 10) },
      { id: 'cpl-2', exerciseId: 'cal-australian-rows', restSeconds: 60, sets: makeBwSets(4, 12) },
      { id: 'cpl-3', exerciseId: 'cal-assisted-pullups', restSeconds: 90, sets: makeBwSets(3, 8) },
      { id: 'cpl-4', exerciseId: 'cal-assisted-chinups', restSeconds: 90, sets: makeBwSets(3, 8) },
      { id: 'cpl-5', exerciseId: 'cal-dead-hangs', restSeconds: 60, sets: makeBwSets(3, 30) },
    ],
  },
  {
    id: 'cal-beginner-core',
    title: 'Calisthenics · Beginner Core & Abs',
    folder: 'Calisthenics',
    notes: 'Planks, anti-extension, and core control.',
    updatedAt: new Date().toISOString(),
    exercises: [
      { id: 'cc-1', exerciseId: 'cal-forearm-plank', restSeconds: 45, sets: makeBwSets(3, 45) },
      { id: 'cc-2', exerciseId: 'cal-dead-bug', restSeconds: 45, sets: makeBwSets(3, 12) },
      { id: 'cc-3', exerciseId: 'cal-bird-dog', restSeconds: 45, sets: makeBwSets(3, 12) },
      { id: 'cc-4', exerciseId: 'cal-reverse-crunches', restSeconds: 45, sets: makeBwSets(3, 15) },
      { id: 'cc-5', exerciseId: 'cal-heel-touches', restSeconds: 45, sets: makeBwSets(3, 20) },
    ],
  },
  {
    id: 'cal-beginner-legs',
    title: 'Calisthenics · Beginner Legs & Glutes',
    folder: 'Calisthenics',
    notes: 'Lower body strength and balance.',
    updatedAt: new Date().toISOString(),
    exercises: [
      { id: 'cl-1', exerciseId: 'cal-bodyweight-squats', restSeconds: 60, sets: makeBwSets(4, 15) },
      { id: 'cl-2', exerciseId: 'cal-reverse-lunges', restSeconds: 60, sets: makeBwSets(3, 12) },
      { id: 'cl-3', exerciseId: 'cal-glute-bridges', restSeconds: 60, sets: makeBwSets(3, 15) },
      { id: 'cl-4', exerciseId: 'cal-wall-sit', restSeconds: 60, sets: makeBwSets(3, 45) },
      { id: 'cl-5', exerciseId: 'cal-calf-raises', restSeconds: 45, sets: makeBwSets(3, 20) },
    ],
  },
  ...CALISTHENICS_MORE_ROUTINES,
];
