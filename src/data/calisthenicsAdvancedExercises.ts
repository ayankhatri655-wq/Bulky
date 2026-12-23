import { CalisthenicsLevel, Exercise, ExerciseType, MuscleGroup, Routine } from '../types/hevy';

const ex = (
  id: string,
  name: string,
  primaryMuscle: MuscleGroup,
  secondaryMuscles: MuscleGroup[],
  calisthenicsLevel: CalisthenicsLevel,
  exerciseType: ExerciseType = 'bodyweight_reps',
  tip?: string
): Exercise => ({
  id,
  name,
  primaryMuscle,
  secondaryMuscles,
  equipment: 'none',
  exerciseType,
  calisthenicsLevel,
  instructions: [
    tip ?? `Perform ${name} with controlled tempo, full range of motion, and braced core.`,
  ],
});

const makeSets = (count: number, reps: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: `crs-${i}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'normal' as const,
    targetWeight: null,
    targetReps: reps,
  }));

export const CALISTHENICS_MORE_EXERCISES: Exercise[] = [
  // BEGINNER — MOBILITY & FLEXIBILITY
  ex('cal-cat-cow', 'Cat-Cow', 'lower_back', ['abdominals', 'upper_back'], 'beginner', 'bodyweight_reps', 'Alternate rounding and arching your spine smoothly with each breath.'),
  ex('cal-childs-pose', "Child's Pose", 'lower_back', ['lats', 'shoulders'], 'beginner', 'duration', 'Sit hips back onto heels and reach arms forward on the floor.'),
  ex('cal-downward-dog', 'Downward Dog', 'hamstrings', ['calves', 'shoulders', 'lats'], 'beginner', 'duration', 'Press hips high into an inverted V, driving heels toward the floor.'),
  ex('cal-worlds-greatest-stretch', "World's Greatest Stretch", 'glutes', ['hamstrings', 'quadriceps', 'upper_back'], 'beginner', 'bodyweight_reps', 'Lunge forward, plant inside hand, and rotate torso open toward the ceiling.'),
  ex('cal-deep-squat-hold', 'Deep Squat Hold', 'quadriceps', ['glutes', 'calves', 'adductors'], 'beginner', 'duration', 'Sink into a full-depth squat keeping heels flat and chest upright.'),

  // INTERMEDIATE — PUSH
  ex('cal-decline-pushups', 'Decline Push-ups', 'chest', ['shoulders', 'triceps'], 'intermediate', 'bodyweight_reps'),
  ex('cal-diamond-pushups', 'Diamond Push-ups', 'triceps', ['chest', 'shoulders'], 'intermediate', 'bodyweight_reps'),
  ex('cal-archer-pushups', 'Archer Push-ups', 'chest', ['triceps', 'shoulders'], 'intermediate', 'bodyweight_reps'),
  ex('cal-pseudo-planche-pushups', 'Pseudo Planche Push-ups', 'shoulders', ['chest', 'triceps'], 'intermediate', 'bodyweight_reps'),
  ex('cal-bench-dips', 'Bench Dips', 'triceps', ['chest', 'shoulders'], 'intermediate', 'bodyweight_reps'),
  ex('cal-parallel-bar-dips', 'Parallel Bar Dips', 'chest', ['triceps', 'shoulders'], 'intermediate', 'bodyweight_reps'),
  ex('cal-elevated-pike-pushups', 'Elevated Pike Push-ups', 'shoulders', ['triceps', 'upper_back'], 'intermediate', 'bodyweight_reps'),
  ex('cal-hindu-pushups', 'Hindu Push-ups', 'chest', ['shoulders', 'triceps', 'lower_back'], 'intermediate', 'bodyweight_reps'),
  ex('cal-explosive-pushups', 'Explosive Push-ups', 'chest', ['triceps', 'shoulders'], 'intermediate', 'bodyweight_reps'),

  // INTERMEDIATE — PULL
  ex('cal-standard-pullups', 'Standard Pull-ups', 'lats', ['biceps', 'upper_back', 'forearms'], 'intermediate', 'bodyweight_reps'),
  ex('cal-chinups', 'Chin-ups', 'biceps', ['lats', 'upper_back', 'forearms'], 'intermediate', 'bodyweight_reps'),
  ex('cal-wide-grip-pullups', 'Wide-Grip Pull-ups', 'lats', ['upper_back', 'biceps'], 'intermediate', 'bodyweight_reps'),
  ex('cal-close-grip-pullups', 'Close-Grip Pull-ups', 'lats', ['biceps', 'forearms'], 'intermediate', 'bodyweight_reps'),
  ex('cal-commando-pullups', 'Commando Pull-ups', 'lats', ['biceps', 'abdominals'], 'intermediate', 'bodyweight_reps'),
  ex('cal-negative-pullups', 'Negative Pull-ups', 'lats', ['biceps', 'upper_back'], 'intermediate', 'bodyweight_reps'),
  ex('cal-inverted-rows', 'Inverted Rows', 'upper_back', ['lats', 'biceps'], 'intermediate', 'bodyweight_reps'),
  ex('cal-feet-elevated-rows', 'Feet-Elevated Rows', 'upper_back', ['lats', 'biceps'], 'intermediate', 'bodyweight_reps'),
  ex('cal-towel-rows', 'Towel Rows', 'upper_back', ['forearms', 'biceps', 'lats'], 'intermediate', 'bodyweight_reps'),

  // INTERMEDIATE — CORE & ABS
  ex('cal-hanging-knee-raises', 'Hanging Knee Raises', 'abdominals', ['forearms'], 'intermediate', 'bodyweight_reps'),
  ex('cal-hanging-leg-raises', 'Hanging Leg Raises', 'abdominals', ['forearms'], 'intermediate', 'bodyweight_reps'),
  ex('cal-tuck-l-sit', 'Tuck L-Sit', 'abdominals', ['triceps', 'quadriceps'], 'intermediate', 'duration'),
  ex('cal-v-ups', 'V-Ups', 'abdominals', ['quadriceps'], 'intermediate', 'bodyweight_reps'),
  ex('cal-flutter-kicks', 'Flutter Kicks', 'abdominals', ['quadriceps'], 'intermediate', 'bodyweight_reps'),
  ex('cal-scissor-kicks', 'Scissor Kicks', 'abdominals', ['adductors'], 'intermediate', 'bodyweight_reps'),
  ex('cal-hollow-body-hold', 'Hollow Body Hold', 'abdominals', ['quadriceps'], 'intermediate', 'duration'),
  ex('cal-hollow-body-rocks', 'Hollow Body Rocks', 'abdominals', [], 'intermediate', 'bodyweight_reps'),
  ex('cal-side-plank', 'Side Plank', 'abdominals', ['shoulders', 'glutes'], 'intermediate', 'duration'),
  ex('cal-dragon-flag-negatives', 'Dragon Flag Negatives', 'abdominals', ['lats', 'lower_back'], 'intermediate', 'bodyweight_reps'),

  // INTERMEDIATE — LEGS & GLUTES
  ex('cal-bulgarian-split-squats', 'Bulgarian Split Squats (Calisthenics)', 'quadriceps', ['glutes', 'hamstrings'], 'intermediate', 'bodyweight_reps'),
  ex('cal-pistol-squat-progressions', 'Pistol Squat Progressions', 'quadriceps', ['glutes', 'calves'], 'intermediate', 'bodyweight_reps'),
  ex('cal-jump-squats', 'Jump Squats', 'full_body', ['quadriceps', 'glutes', 'calves'], 'intermediate', 'bodyweight_reps'),
  ex('cal-walking-lunges', 'Walking Lunges', 'quadriceps', ['glutes', 'hamstrings'], 'intermediate', 'bodyweight_reps'),
  ex('cal-single-leg-glute-bridges', 'Single-Leg Glute Bridges', 'glutes', ['hamstrings', 'lower_back'], 'intermediate', 'bodyweight_reps'),
  ex('cal-single-leg-calf-raises', 'Single-Leg Calf Raises', 'calves', [], 'intermediate', 'bodyweight_reps'),
  ex('cal-cossack-squats', 'Cossack Squats', 'quadriceps', ['adductors', 'glutes', 'hamstrings'], 'intermediate', 'bodyweight_reps'),
  ex('cal-shrimp-squat-progressions', 'Shrimp Squat Progressions', 'quadriceps', ['glutes'], 'intermediate', 'bodyweight_reps'),
  ex('cal-nordic-curl-negatives', 'Nordic Curl Negatives', 'hamstrings', ['glutes', 'calves'], 'intermediate', 'bodyweight_reps'),

  // INTERMEDIATE — BALANCE & STABILITY
  ex('cal-crow-pose', 'Crow Pose', 'shoulders', ['abdominals', 'triceps', 'forearms'], 'intermediate', 'duration'),
  ex('cal-frog-stand', 'Frog Stand', 'shoulders', ['triceps', 'forearms', 'abdominals'], 'intermediate', 'duration'),
  ex('cal-wall-handstand-hold', 'Wall Handstand Hold', 'shoulders', ['triceps', 'traps', 'abdominals'], 'intermediate', 'duration'),
  ex('cal-wall-walks', 'Wall Walks', 'shoulders', ['chest', 'triceps', 'abdominals'], 'intermediate', 'bodyweight_reps'),
  ex('cal-bear-crawl', 'Bear Crawl', 'full_body', ['shoulders', 'abdominals', 'quadriceps'], 'intermediate', 'bodyweight_reps'),
  ex('cal-crab-walk', 'Crab Walk', 'triceps', ['shoulders', 'glutes', 'hamstrings'], 'intermediate', 'bodyweight_reps'),

  // ADVANCED — PUSH
  ex('cal-handstand-pushups', 'Handstand Push-ups', 'shoulders', ['triceps', 'traps'], 'advanced', 'bodyweight_reps'),
  ex('cal-wall-assisted-hspu', 'Wall-Assisted Handstand Push-ups', 'shoulders', ['triceps', 'traps'], 'advanced', 'bodyweight_reps'),
  ex('cal-deep-dips', 'Deep Dips', 'chest', ['triceps', 'shoulders'], 'advanced', 'bodyweight_reps'),
  ex('cal-ring-dips', 'Ring Dips', 'chest', ['triceps', 'shoulders', 'abdominals'], 'advanced', 'bodyweight_reps'),
  ex('cal-full-range-archer-pushups', 'Full-Range Archer Push-ups', 'chest', ['triceps', 'shoulders'], 'advanced', 'bodyweight_reps'),
  ex('cal-one-arm-pushup-prog', 'One-Arm Push-up Progressions', 'chest', ['triceps', 'shoulders', 'abdominals'], 'advanced', 'bodyweight_reps'),
  ex('cal-planche-lean-pushups', 'Planche Lean Push-ups', 'shoulders', ['chest', 'triceps', 'abdominals'], 'advanced', 'bodyweight_reps'),
  ex('cal-90-deg-pushup-prog', '90-Degree Push-up Progressions', 'shoulders', ['chest', 'triceps', 'abdominals'], 'advanced', 'bodyweight_reps'),
  ex('cal-tiger-bend-pushups', 'Tiger Bend Push-ups', 'triceps', ['shoulders', 'chest'], 'advanced', 'bodyweight_reps'),

  // ADVANCED — PULL
  ex('cal-chest-to-bar-pullups', 'Chest-to-Bar Pull-ups', 'lats', ['upper_back', 'biceps'], 'advanced', 'bodyweight_reps'),
  ex('cal-lsit-pullups', 'L-Sit Pull-ups', 'lats', ['abdominals', 'biceps'], 'advanced', 'bodyweight_reps'),
  ex('cal-archer-pullups', 'Archer Pull-ups', 'lats', ['biceps', 'upper_back'], 'advanced', 'bodyweight_reps'),
  ex('cal-typewriter-pullups', 'Typewriter Pull-ups', 'lats', ['biceps', 'upper_back'], 'advanced', 'bodyweight_reps'),
  ex('cal-muscle-ups', 'Muscle-ups', 'full_body', ['lats', 'chest', 'triceps'], 'advanced', 'bodyweight_reps'),
  ex('cal-explosive-ctb-pullups', 'Explosive Chest-to-Bar Pull-ups', 'lats', ['upper_back', 'biceps'], 'advanced', 'bodyweight_reps'),
  ex('cal-front-lever-raises', 'Front Lever Raises', 'lats', ['abdominals', 'upper_back'], 'advanced', 'bodyweight_reps'),
  ex('cal-tuck-front-lever-holds', 'Tuck Front Lever Holds', 'lats', ['upper_back', 'abdominals'], 'advanced', 'duration'),
  ex('cal-tuck-back-lever-holds', 'Tuck Back Lever Holds', 'shoulders', ['lower_back', 'biceps', 'abdominals'], 'advanced', 'duration'),

  // ADVANCED — CORE & ABS
  ex('cal-dragon-flags', 'Dragon Flags', 'abdominals', ['lats', 'lower_back'], 'advanced', 'bodyweight_reps'),
  ex('cal-toes-to-bar', 'Toes-to-Bar', 'abdominals', ['lats', 'forearms'], 'advanced', 'bodyweight_reps'),
  ex('cal-windshield-wipers', 'Windshield Wipers', 'abdominals', ['lats', 'forearms'], 'advanced', 'bodyweight_reps'),
  ex('cal-v-sit-progressions', 'V-Sit Progressions', 'abdominals', ['quadriceps', 'triceps'], 'advanced', 'duration'),
  ex('cal-hanging-l-sit', 'Hanging L-Sit', 'abdominals', ['forearms', 'quadriceps'], 'advanced', 'duration'),
  ex('cal-straddle-l-sit', 'Straddle L-Sit', 'abdominals', ['adductors', 'triceps'], 'advanced', 'duration'),
  ex('cal-human-flag-progressions', 'Human Flag Progressions', 'abdominals', ['shoulders', 'lats'], 'advanced', 'duration'),

  // ADVANCED — LEGS & GLUTES
  ex('cal-full-pistol-squats', 'Full Pistol Squats', 'quadriceps', ['glutes', 'calves'], 'advanced', 'bodyweight_reps'),
  ex('cal-shrimp-squats', 'Shrimp Squats', 'quadriceps', ['glutes'], 'advanced', 'bodyweight_reps'),
  ex('cal-nordic-hamstring-curls', 'Nordic Hamstring Curls', 'hamstrings', ['glutes', 'calves'], 'advanced', 'bodyweight_reps'),
  ex('cal-single-leg-nordic-prog', 'Single-Leg Nordic Curl Progressions', 'hamstrings', ['glutes'], 'advanced', 'bodyweight_reps'),
  ex('cal-assisted-sissy-squats', 'Assisted Sissy Squats', 'quadriceps', ['abdominals'], 'advanced', 'bodyweight_reps'),
  ex('cal-skater-squats', 'Skater Squats', 'quadriceps', ['glutes', 'hamstrings'], 'advanced', 'bodyweight_reps'),
  ex('cal-single-leg-box-jumps', 'Single-Leg Box Jumps', 'quadriceps', ['glutes', 'calves'], 'advanced', 'bodyweight_reps'),

  // ADVANCED — STATIC HOLDS
  ex('cal-full-l-sit', 'Full L-Sit', 'abdominals', ['triceps', 'quadriceps'], 'advanced', 'duration'),
  ex('cal-adv-tuck-front-lever', 'Advanced Tuck Front Lever', 'lats', ['upper_back', 'abdominals'], 'advanced', 'duration'),
  ex('cal-straddle-front-lever', 'Straddle Front Lever', 'lats', ['upper_back', 'abdominals'], 'advanced', 'duration'),
  ex('cal-back-lever', 'Back Lever', 'shoulders', ['lower_back', 'biceps', 'abdominals'], 'advanced', 'duration'),
  ex('cal-tuck-planche', 'Tuck Planche', 'shoulders', ['chest', 'triceps', 'abdominals'], 'advanced', 'duration'),
  ex('cal-adv-tuck-planche', 'Advanced Tuck Planche', 'shoulders', ['chest', 'triceps', 'abdominals'], 'advanced', 'duration'),
  ex('cal-straddle-planche', 'Straddle Planche', 'shoulders', ['chest', 'triceps', 'abdominals'], 'advanced', 'duration'),
  ex('cal-handstand-hold', 'Handstand Hold', 'shoulders', ['triceps', 'traps', 'abdominals'], 'advanced', 'duration'),
  ex('cal-human-flag-hold', 'Human Flag Hold', 'abdominals', ['shoulders', 'lats'], 'advanced', 'duration'),

  // ELITE — EXTREME PUSH
  ex('cal-full-planche', 'Full Planche', 'shoulders', ['chest', 'triceps', 'abdominals'], 'elite', 'duration'),
  ex('cal-full-planche-pushups', 'Full Planche Push-ups', 'shoulders', ['chest', 'triceps', 'abdominals'], 'elite', 'bodyweight_reps'),
  ex('cal-one-arm-handstand', 'One-Arm Handstand', 'shoulders', ['triceps', 'traps', 'abdominals'], 'elite', 'duration'),
  ex('cal-freestanding-hspu', 'Freestanding Handstand Push-ups', 'shoulders', ['triceps', 'traps'], 'elite', 'bodyweight_reps'),
  ex('cal-90-degree-pushups', '90-Degree Push-ups', 'shoulders', ['chest', 'triceps', 'abdominals'], 'elite', 'bodyweight_reps'),
  ex('cal-maltese-hold', 'Maltese Hold', 'shoulders', ['chest', 'biceps', 'abdominals'], 'elite', 'duration'),
  ex('cal-victorian-cross', 'Victorian Cross', 'lats', ['shoulders', 'biceps', 'abdominals'], 'elite', 'duration'),
  ex('cal-ring-iron-cross', 'Ring Iron Cross', 'chest', ['shoulders', 'lats', 'biceps'], 'elite', 'duration'),

  // ELITE — EXTREME PULL
  ex('cal-one-arm-pullup', 'One-Arm Pull-up', 'lats', ['biceps', 'forearms', 'upper_back'], 'elite', 'bodyweight_reps'),
  ex('cal-one-arm-chinup', 'One-Arm Chin-up', 'biceps', ['lats', 'forearms', 'upper_back'], 'elite', 'bodyweight_reps'),
  ex('cal-front-lever-pullups', 'Front Lever Pull-ups', 'lats', ['upper_back', 'biceps', 'abdominals'], 'elite', 'bodyweight_reps'),
  ex('cal-full-front-lever-raises', 'Full Front Lever Raises', 'lats', ['abdominals', 'upper_back'], 'elite', 'bodyweight_reps'),
  ex('cal-hefesto', 'Hefesto', 'biceps', ['shoulders', 'lats', 'forearms'], 'elite', 'bodyweight_reps'),
  ex('cal-full-back-lever-pullups', 'Full Back Lever Pull-ups', 'shoulders', ['lats', 'biceps', 'lower_back'], 'elite', 'bodyweight_reps'),
  ex('cal-one-arm-front-lever-prog', 'One-Arm Front Lever Progressions', 'lats', ['abdominals', 'upper_back'], 'elite', 'duration'),

  // ELITE — EXTREME CORE & STATIC SKILLS
  ex('cal-full-v-sit', 'Full V-Sit', 'abdominals', ['quadriceps', 'triceps'], 'elite', 'duration'),
  ex('cal-manna', 'Manna', 'abdominals', ['shoulders', 'triceps', 'lower_back'], 'elite', 'duration'),
  ex('cal-full-human-flag', 'Full Human Flag', 'abdominals', ['shoulders', 'lats'], 'elite', 'duration'),
  ex('cal-victorian-hold', 'Victorian Hold', 'lats', ['shoulders', 'biceps'], 'elite', 'duration'),
  ex('cal-full-straddle-planche', 'Full Straddle Planche', 'shoulders', ['chest', 'triceps', 'abdominals'], 'elite', 'duration'),
  ex('cal-full-front-lever', 'Full Front Lever', 'lats', ['upper_back', 'abdominals'], 'elite', 'duration'),
  ex('cal-full-back-lever', 'Full Back Lever', 'shoulders', ['lower_back', 'biceps'], 'elite', 'duration'),

  // ELITE — DYNAMIC & FREESTYLE
  ex('cal-360-pullup', '360 Pull-up', 'full_body', ['lats', 'biceps', 'abdominals'], 'elite', 'bodyweight_reps'),
  ex('cal-bar-spin', 'Bar Spin', 'full_body', ['lats', 'forearms', 'abdominals'], 'elite', 'bodyweight_reps'),
  ex('cal-muscle-up-variations', 'Muscle-up Variations', 'full_body', ['lats', 'chest', 'triceps'], 'elite', 'bodyweight_reps'),
  ex('cal-clapping-pullups', 'Clapping Pull-ups', 'lats', ['biceps', 'forearms'], 'elite', 'bodyweight_reps'),
  ex('cal-freestyle-bar-combos', 'Freestyle Bar Combos', 'full_body', ['lats', 'forearms', 'abdominals'], 'elite', 'bodyweight_reps'),
  ex('cal-swing-to-handstand', 'Swing-to-Handstand', 'shoulders', ['abdominals', 'lats'], 'elite', 'bodyweight_reps'),
  ex('cal-handstand-walking', 'Handstand Walking', 'shoulders', ['triceps', 'abdominals'], 'elite', 'duration'),
  ex('cal-press-to-handstand', 'Press to Handstand', 'shoulders', ['abdominals', 'triceps'], 'elite', 'bodyweight_reps'),

  // SPECIAL CALISTHENICS CATEGORIES (Unique additions)
  ex('cal-explosive-transitions', 'Explosive Transitions', 'full_body', ['lats', 'chest', 'shoulders'], 'special', 'bodyweight_reps'),
  ex('cal-ring-rows', 'Ring Rows', 'upper_back', ['lats', 'biceps'], 'special', 'bodyweight_reps'),
  ex('cal-ring-pushups', 'Ring Push-ups', 'chest', ['shoulders', 'triceps', 'abdominals'], 'special', 'bodyweight_reps'),
  ex('cal-ring-muscle-ups', 'Ring Muscle-ups', 'full_body', ['lats', 'chest', 'triceps'], 'special', 'bodyweight_reps'),
  ex('cal-ring-support-hold', 'Ring Support Hold', 'shoulders', ['chest', 'triceps', 'abdominals'], 'special', 'duration'),
  ex('cal-ring-curls', 'Ring Curls', 'biceps', ['forearms'], 'special', 'bodyweight_reps'),
  ex('cal-burpees', 'Burpees', 'full_body', ['chest', 'quadriceps', 'cardio'], 'special', 'bodyweight_reps'),
  ex('cal-broad-jumps', 'Broad Jumps', 'quadriceps', ['glutes', 'calves'], 'special', 'bodyweight_reps'),
  ex('cal-tuck-jumps', 'Tuck Jumps', 'quadriceps', ['calves', 'abdominals'], 'special', 'bodyweight_reps'),
  ex('cal-clap-pushups', 'Clap Push-ups', 'chest', ['triceps', 'shoulders'], 'special', 'bodyweight_reps'),
  ex('cal-skater-jumps', 'Skater Jumps', 'glutes', ['quadriceps', 'calves', 'abductors'], 'special', 'bodyweight_reps'),
  ex('cal-towel-hangs', 'Towel Hangs', 'forearms', ['lats'], 'special', 'duration'),
  ex('cal-fingertip-pushups', 'Fingertip Push-ups', 'forearms', ['chest', 'triceps'], 'special', 'bodyweight_reps'),
  ex('cal-front-splits', 'Front Splits', 'hamstrings', ['quadriceps', 'glutes'], 'special', 'duration'),
  ex('cal-middle-splits', 'Middle Splits', 'adductors', ['hamstrings'], 'special', 'duration'),
  ex('cal-pancake-stretch', 'Pancake Stretch', 'adductors', ['hamstrings', 'lower_back'], 'special', 'duration'),
  ex('cal-shoulder-mobility', 'Shoulder Mobility', 'shoulders', ['chest', 'upper_back'], 'special', 'duration'),
  ex('cal-bridge', 'Bridge', 'lower_back', ['shoulders', 'glutes', 'abdominals'], 'special', 'duration'),
  ex('cal-jefferson-curl', 'Jefferson Curl', 'lower_back', ['hamstrings'], 'special', 'bodyweight_reps'),
  ex('cal-hip-flexor-stretch', 'Hip Flexor Stretch', 'quadriceps', ['glutes'], 'special', 'duration'),
  ex('cal-hamstring-stretch', 'Hamstring Stretch', 'hamstrings', ['calves'], 'special', 'duration'),
  ex('cal-wrist-mobility', 'Wrist Mobility', 'forearms', [], 'special', 'duration'),
];

export const CALISTHENICS_MORE_ROUTINES: Routine[] = [
  {
    id: 'cal-beginner-mobility',
    title: 'Calisthenics · Beginner Mobility',
    folder: 'Calisthenics',
    notes: 'Beginner mobility & flexibility flow.',
    updatedAt: new Date().toISOString(),
    exercises: [
      { id: 'cm-1', exerciseId: 'cal-cat-cow', restSeconds: 30, sets: makeSets(2, 10) },
      { id: 'cm-2', exerciseId: 'cal-childs-pose', restSeconds: 30, sets: makeSets(2, 45) },
      { id: 'cm-3', exerciseId: 'cal-downward-dog', restSeconds: 30, sets: makeSets(2, 45) },
      { id: 'cm-4', exerciseId: 'cal-worlds-greatest-stretch', restSeconds: 30, sets: makeSets(2, 8) },
      { id: 'cm-5', exerciseId: 'cal-deep-squat-hold', restSeconds: 30, sets: makeSets(2, 45) },
    ],
  },
  {
    id: 'cal-intermediate-full',
    title: 'Calisthenics · Intermediate Full Body',
    folder: 'Calisthenics',
    notes: 'Dips, Pull-ups, Hanging Leg Raises, Bulgarian Split Squats & Crow Pose.',
    updatedAt: new Date().toISOString(),
    exercises: [
      { id: 'ci-1', exerciseId: 'cal-parallel-bar-dips', restSeconds: 90, sets: makeSets(4, 10) },
      { id: 'ci-2', exerciseId: 'cal-standard-pullups', restSeconds: 90, sets: makeSets(4, 8) },
      { id: 'ci-3', exerciseId: 'cal-hanging-leg-raises', restSeconds: 60, sets: makeSets(3, 12) },
      { id: 'ci-4', exerciseId: 'cal-bulgarian-split-squats', restSeconds: 60, sets: makeSets(3, 12) },
      { id: 'ci-5', exerciseId: 'cal-crow-pose', restSeconds: 60, sets: makeSets(3, 20) },
    ],
  },
  {
    id: 'cal-advanced-skills',
    title: 'Calisthenics · Advanced Strength & Skills',
    folder: 'Calisthenics',
    notes: 'HSPU, Muscle-ups, Dragon Flags, Pistol Squats & Static Holds.',
    updatedAt: new Date().toISOString(),
    exercises: [
      { id: 'ca-1', exerciseId: 'cal-handstand-pushups', restSeconds: 120, sets: makeSets(4, 6) },
      { id: 'ca-2', exerciseId: 'cal-muscle-ups', restSeconds: 120, sets: makeSets(4, 5) },
      { id: 'ca-3', exerciseId: 'cal-dragon-flags', restSeconds: 90, sets: makeSets(3, 6) },
      { id: 'ca-4', exerciseId: 'cal-full-pistol-squats', restSeconds: 90, sets: makeSets(3, 8) },
      { id: 'ca-5', exerciseId: 'cal-tuck-planche', restSeconds: 90, sets: makeSets(4, 15) },
    ],
  },
  {
    id: 'cal-elite-mastery',
    title: 'Calisthenics · Elite Skills',
    folder: 'Calisthenics',
    notes: 'Full Planche, One-Arm Pull-up, Full Front Lever, Manna & Press to Handstand.',
    updatedAt: new Date().toISOString(),
    exercises: [
      { id: 'ce-1', exerciseId: 'cal-full-planche', restSeconds: 150, sets: makeSets(4, 10) },
      { id: 'ce-2', exerciseId: 'cal-one-arm-pullup', restSeconds: 150, sets: makeSets(4, 3) },
      { id: 'ce-3', exerciseId: 'cal-full-front-lever', restSeconds: 150, sets: makeSets(4, 10) },
      { id: 'ce-4', exerciseId: 'cal-manna', restSeconds: 120, sets: makeSets(3, 10) },
      { id: 'ce-5', exerciseId: 'cal-press-to-handstand', restSeconds: 120, sets: makeSets(3, 5) },
    ],
  },
  {
    id: 'cal-special-rings-plyo',
    title: 'Calisthenics · Special (Rings & Plyo)',
    folder: 'Calisthenics',
    notes: 'Rings strength, plyometrics, and full-body conditioning.',
    updatedAt: new Date().toISOString(),
    exercises: [
      { id: 'cs-1', exerciseId: 'cal-ring-muscle-ups', restSeconds: 120, sets: makeSets(3, 5) },
      { id: 'cs-2', exerciseId: 'cal-ring-pushups', restSeconds: 60, sets: makeSets(3, 12) },
      { id: 'cs-3', exerciseId: 'cal-ring-rows', restSeconds: 60, sets: makeSets(3, 12) },
      { id: 'cs-4', exerciseId: 'cal-clap-pushups', restSeconds: 60, sets: makeSets(3, 10) },
      { id: 'cs-5', exerciseId: 'cal-burpees', restSeconds: 60, sets: makeSets(3, 15) },
    ],
  },
];
