import { UserProfile, Exercise, WorkoutDay, WorkoutSplit, Goal, ActivityLevel, Metabolism, WorkoutPreference } from '@/types/user';
import { getAllExercisesForCategory } from './equipmentMatcher';
import { EXERCISE_INSTRUCTIONS, ExerciseInstruction } from '@/mocks/exerciseInstructions';

interface WorkoutParameters {
  goal: Goal;
  activityLevel: ActivityLevel;
  metabolism: Metabolism;
  duration: number;
  split: WorkoutSplit;
  daysPerWeek: number;
  workoutPreference?: WorkoutPreference;
  focusMuscles?: string[];
  bodyweightOnly?: boolean;
  availableEquipment?: string[];
}

type ExerciseRole = 'primary_compound' | 'secondary_compound' | 'accessory' | 'isolation' | 'finisher';

interface ExerciseWithRole extends ExerciseInstruction {
  role: ExerciseRole;
}

function getExerciseRole(exercise: ExerciseInstruction, category: string): ExerciseRole {
  const name = exercise.name.toLowerCase();
  const isCompound = exercise.exerciseType === 'compound';
  const isBodyweight = exercise.primaryEquipment === 'Bodyweight';
  
  const isPrimaryCompoundName = 
    name.includes('barbell bench press') ||
    name.includes('barbell squat') ||
    name.includes('deadlift') ||
    name.includes('overhead barbell press') ||
    name.includes('barbell row') ||
    (name.includes('pull-up') && name.includes('weighted'));
  
  if (isCompound && isPrimaryCompoundName && !name.includes('dumbbell')) {
    return 'primary_compound';
  }
  
  const isSecondaryCompoundName = 
    name.includes('dumbbell press') ||
    name.includes('incline') ||
    name.includes('overhead') ||
    name.includes('seated cable row') ||
    name.includes('front squat') ||
    name.includes('bulgarian') ||
    name.includes('romanian deadlift') ||
    name.includes('hip thrust');
  
  if (isCompound && isSecondaryCompoundName) {
    return 'secondary_compound';
  }
  
  if (isCompound) {
    return 'accessory';
  }
  
  if (isBodyweight && (name.includes('push-up') || name.includes('burpee') || name.includes('jump') || name.includes('plank'))) {
    return 'finisher';
  }
  
  return 'isolation';
}

function getSetsRepsRest(
  goal: Goal,
  role: ExerciseRole,
  workoutPreference?: WorkoutPreference
): { sets: number; reps: string; rest: string } {
  const effectiveGoal = workoutPreference || goal;

  if (effectiveGoal === 'strength' || workoutPreference === 'strength') {
    if (role === 'primary_compound') return { sets: 5, reps: '3-5', rest: '3 min' };
    if (role === 'secondary_compound') return { sets: 4, reps: '6-8', rest: '2 min' };
    if (role === 'accessory') return { sets: 3, reps: '6-10', rest: '90s' };
    if (role === 'isolation') return { sets: 3, reps: '10-12', rest: '60s' };
    return { sets: 3, reps: '8-10', rest: '45s' };
  }

  if (effectiveGoal === 'powerbuilding' || workoutPreference === 'power') {
    if (role === 'primary_compound') return { sets: 4, reps: '4-6', rest: '2-3 min' };
    if (role === 'secondary_compound') return { sets: 4, reps: '6-8', rest: '2 min' };
    if (role === 'accessory') return { sets: 3, reps: '8-12', rest: '90s' };
    if (role === 'isolation') return { sets: 3, reps: '10-15', rest: '60s' };
    return { sets: 3, reps: '12-15', rest: '45s' };
  }

  if (effectiveGoal === 'gain' || effectiveGoal === 'bodybuilding' || workoutPreference === 'hypertrophy') {
    if (role === 'primary_compound') return { sets: 4, reps: '6-10', rest: '2-3 min' };
    if (role === 'secondary_compound') return { sets: 3, reps: '8-10', rest: '90-120s' };
    if (role === 'accessory') return { sets: 3, reps: '10-12', rest: '90s' };
    if (role === 'isolation') return { sets: 3, reps: '12-15', rest: '60s' };
    return { sets: 3, reps: '15-20', rest: '30-60s' };
  }

  if (effectiveGoal === 'lose' || effectiveGoal === 'endurance' || workoutPreference === 'endurance') {
    if (role === 'primary_compound') return { sets: 4, reps: '10-12', rest: '90s' };
    if (role === 'secondary_compound') return { sets: 3, reps: '12-15', rest: '60s' };
    if (role === 'accessory') return { sets: 3, reps: '15', rest: '45s' };
    if (role === 'isolation') return { sets: 3, reps: '15-20', rest: '30-45s' };
    return { sets: 3, reps: '20', rest: '30s' };
  }

  if (role === 'primary_compound') return { sets: 4, reps: '6-10', rest: '2-3 min' };
  if (role === 'secondary_compound') return { sets: 3, reps: '8-12', rest: '90s' };
  if (role === 'accessory') return { sets: 3, reps: '10-12', rest: '75s' };
  if (role === 'isolation') return { sets: 3, reps: '12-15', rest: '60s' };
  return { sets: 3, reps: '12-15', rest: '45s' };
}

function calculateExerciseCount(duration: number): number {
  if (duration <= 30) return 5;
  if (duration <= 45) return 7;
  if (duration <= 60) return 9;
  if (duration <= 75) return 10;
  return 12;
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function removeDuplicatesByPattern(exercises: ExerciseInstruction[]): ExerciseInstruction[] {
  const seen = new Set<string>();
  const result: ExerciseInstruction[] = [];
  
  for (const ex of exercises) {
    const baseName = ex.name
      .toLowerCase()
      .replace(/barbell|dumbbell|cable|machine|smith|ez-bar|ez bar|weighted|single-arm|single arm|incline|decline|flat|wide|close|narrow/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    
    if (!seen.has(baseName)) {
      seen.add(baseName);
      result.push(ex);
    }
  }
  
  return result;
}

function selectExercisesByPattern(
  category: 'Push' | 'Pull' | 'Legs' | 'Full Body' | 'Upper Body',
  duration: number,
  bodyweightOnly: boolean,
  availableEquipment: string[],
  goal: Goal,
  workoutPreference?: WorkoutPreference
): ExerciseWithRole[] {
  const equipment = bodyweightOnly ? ['Bodyweight'] : availableEquipment;
  
  const allExercises = getAllExercisesForCategory(category, equipment, 'compound').concat(
    getAllExercisesForCategory(category, equipment, 'isolation')
  );
  
  const uniqueExercises = removeDuplicatesByPattern(allExercises);
  
  const exercisesWithRoles: ExerciseWithRole[] = uniqueExercises.map(ex => ({
    ...ex,
    role: getExerciseRole(ex, category)
  }));
  
  const primaryCompounds = shuffleArray(exercisesWithRoles.filter(e => e.role === 'primary_compound'));
  const secondaryCompounds = shuffleArray(exercisesWithRoles.filter(e => e.role === 'secondary_compound'));
  const accessories = shuffleArray(exercisesWithRoles.filter(e => e.role === 'accessory'));
  const isolations = shuffleArray(exercisesWithRoles.filter(e => e.role === 'isolation'));
  const finishers = shuffleArray(exercisesWithRoles.filter(e => e.role === 'finisher'));
  
  const selected: ExerciseWithRole[] = [];
  
  if (duration <= 30) {
    if (primaryCompounds.length > 0) selected.push(primaryCompounds[0]);
    if (secondaryCompounds.length > 0) selected.push(secondaryCompounds[0]);
    if (accessories.length > 0) selected.push(accessories[0]);
    if (isolations.length > 0) selected.push(isolations[0]);
    if (isolations.length > 1) selected.push(isolations[1]);
  } else if (duration <= 45) {
    if (primaryCompounds.length > 0) selected.push(primaryCompounds[0]);
    if (secondaryCompounds.length > 0) selected.push(secondaryCompounds[0]);
    if (secondaryCompounds.length > 1) selected.push(secondaryCompounds[1]);
    if (accessories.length > 0) selected.push(accessories[0]);
    if (isolations.length > 0) selected.push(isolations[0]);
    if (isolations.length > 1) selected.push(isolations[1]);
    if (finishers.length > 0) selected.push(finishers[0]);
  } else if (duration <= 60) {
    if (primaryCompounds.length > 0) selected.push(primaryCompounds[0]);
    if (secondaryCompounds.length > 0) selected.push(secondaryCompounds[0]);
    if (secondaryCompounds.length > 1) selected.push(secondaryCompounds[1]);
    if (accessories.length > 0) selected.push(accessories[0]);
    if (accessories.length > 1) selected.push(accessories[1]);
    if (isolations.length > 0) selected.push(isolations[0]);
    if (isolations.length > 1) selected.push(isolations[1]);
    if (isolations.length > 2) selected.push(isolations[2]);
    if (finishers.length > 0) selected.push(finishers[0]);
  } else {
    if (primaryCompounds.length > 0) selected.push(primaryCompounds[0]);
    if (primaryCompounds.length > 1) selected.push(primaryCompounds[1]);
    if (secondaryCompounds.length > 0) selected.push(secondaryCompounds[0]);
    if (secondaryCompounds.length > 1) selected.push(secondaryCompounds[1]);
    if (accessories.length > 0) selected.push(accessories[0]);
    if (accessories.length > 1) selected.push(accessories[1]);
    if (isolations.length > 0) selected.push(isolations[0]);
    if (isolations.length > 1) selected.push(isolations[1]);
    if (isolations.length > 2) selected.push(isolations[2]);
    if (isolations.length > 3) selected.push(isolations[3]);
    if (finishers.length > 0) selected.push(finishers[0]);
  }
  
  return selected.filter((ex, idx, arr) => {
    const baseName = ex.name.toLowerCase().replace(/barbell|dumbbell|cable|machine|smith/gi, '').trim();
    return arr.findIndex(e => {
      const eBaseName = e.name.toLowerCase().replace(/barbell|dumbbell|cable|machine|smith/gi, '').trim();
      return eBaseName === baseName;
    }) === idx;
  });
}

function generateWorkoutByCategory(
  category: 'Push' | 'Pull' | 'Legs' | 'Full Body' | 'Upper Body',
  params: WorkoutParameters
): Exercise[] {
  const { goal, duration, workoutPreference, bodyweightOnly = false, availableEquipment = [] } = params;
  const exercises: Exercise[] = [];

  if (category === 'Full Body') {
    const pushSelected = selectExercisesByPattern('Push', Math.floor(duration / 3), bodyweightOnly, availableEquipment, goal, workoutPreference);
    const pullSelected = selectExercisesByPattern('Pull', Math.floor(duration / 3), bodyweightOnly, availableEquipment, goal, workoutPreference);
    const legSelected = selectExercisesByPattern('Legs', Math.floor(duration / 3), bodyweightOnly, availableEquipment, goal, workoutPreference);

    const allSelected = [...pushSelected, ...pullSelected, ...legSelected];
    
    const sorted = allSelected.sort((a, b) => {
      const roleOrder: ExerciseRole[] = ['primary_compound', 'secondary_compound', 'accessory', 'isolation', 'finisher'];
      return roleOrder.indexOf(a.role) - roleOrder.indexOf(b.role);
    });

    sorted.forEach((ex) => {
      const config = getSetsRepsRest(goal, ex.role, workoutPreference);
      exercises.push({ id: `ex-${exercises.length}`, name: ex.name, ...config });
    });
  } else if (category === 'Upper Body') {
    const pushSelected = selectExercisesByPattern('Push', Math.floor(duration / 2), bodyweightOnly, availableEquipment, goal, workoutPreference);
    const pullSelected = selectExercisesByPattern('Pull', Math.floor(duration / 2), bodyweightOnly, availableEquipment, goal, workoutPreference);

    const allSelected = [...pushSelected, ...pullSelected];
    
    const sorted = allSelected.sort((a, b) => {
      const roleOrder: ExerciseRole[] = ['primary_compound', 'secondary_compound', 'accessory', 'isolation', 'finisher'];
      return roleOrder.indexOf(a.role) - roleOrder.indexOf(b.role);
    });

    sorted.forEach((ex) => {
      const config = getSetsRepsRest(goal, ex.role, workoutPreference);
      exercises.push({ id: `ex-${exercises.length}`, name: ex.name, ...config });
    });
  } else {
    const selectedExercises = selectExercisesByPattern(category, duration, bodyweightOnly, availableEquipment, goal, workoutPreference);

    selectedExercises.forEach((ex) => {
      const config = getSetsRepsRest(goal, ex.role, workoutPreference);
      exercises.push({ id: `ex-${exercises.length}`, name: ex.name, ...config });
    });
  }

  return exercises;
}

export function generateAdaptiveWorkout(
  params: WorkoutParameters,
  workoutType: 'push' | 'pull' | 'legs' | 'full' | 'upper'
): WorkoutDay {
  let exercises: Exercise[] = [];
  let dayName = '';
  let category: 'Push' | 'Pull' | 'Legs' | 'Full Body' | 'Upper Body' = 'Full Body';

  switch (workoutType) {
    case 'push':
      category = 'Push';
      dayName = 'Push Day';
      break;
    case 'pull':
      category = 'Pull';
      dayName = 'Pull Day';
      break;
    case 'legs':
      category = 'Legs';
      dayName = 'Leg Day';
      break;
    case 'upper':
      category = 'Upper Body';
      dayName = 'Upper Body';
      break;
    case 'full':
      category = 'Full Body';
      dayName = 'Full Body';
      break;
  }

  exercises = generateWorkoutByCategory(category, params);

  if (params.focusMuscles && params.focusMuscles.length > 0) {
    dayName += ` • ${params.focusMuscles.join(', ')} Focus`;
  }

  return {
    dayName,
    exercises,
    duration: params.duration,
    focusMuscles: params.focusMuscles,
    workoutType,
  };
}

export function generateAdaptiveWeeklyPlan(profile: UserProfile): WorkoutDay[] {
  const hasGymAccess = profile.selectedAmenities && profile.selectedAmenities.length > 0;
  const bodyweightOnly = !hasGymAccess;
  
  const params: WorkoutParameters = {
    goal: profile.goals?.[0] || 'maintain',
    activityLevel: profile.activityLevel,
    metabolism: profile.metabolism,
    duration: profile.workoutDuration || 60,
    split: profile.workoutSplit,
    daysPerWeek: profile.daysPerWeek,
    workoutPreference: profile.workoutPreference,
    bodyweightOnly,
    availableEquipment: profile.selectedAmenities || [],
  };

  const days: WorkoutDay[] = [];

  if (profile.workoutSplit === 'push_pull_legs') {
    if (profile.daysPerWeek === 3) {
      days.push(generateAdaptiveWorkout(params, 'push'));
      days.push(generateAdaptiveWorkout(params, 'pull'));
      days.push(generateAdaptiveWorkout(params, 'legs'));
    } else if (profile.daysPerWeek === 4) {
      days.push(generateAdaptiveWorkout(params, 'push'));
      days.push(generateAdaptiveWorkout(params, 'pull'));
      days.push(generateAdaptiveWorkout(params, 'legs'));
      days.push(generateAdaptiveWorkout(params, 'push'));
    } else if (profile.daysPerWeek === 5) {
      days.push(generateAdaptiveWorkout(params, 'push'));
      days.push(generateAdaptiveWorkout(params, 'pull'));
      days.push(generateAdaptiveWorkout(params, 'legs'));
      days.push(generateAdaptiveWorkout(params, 'push'));
      days.push(generateAdaptiveWorkout(params, 'pull'));
    } else {
      days.push(generateAdaptiveWorkout(params, 'push'));
      days.push(generateAdaptiveWorkout(params, 'pull'));
      days.push(generateAdaptiveWorkout(params, 'legs'));
      days.push(generateAdaptiveWorkout(params, 'push'));
      days.push(generateAdaptiveWorkout(params, 'pull'));
      days.push(generateAdaptiveWorkout(params, 'legs'));
    }
  } else if (profile.workoutSplit === 'full_body') {
    for (let i = 0; i < profile.daysPerWeek; i++) {
      days.push(generateAdaptiveWorkout(params, 'full'));
    }
  } else {
    for (let i = 0; i < Math.min(profile.daysPerWeek, 6); i++) {
      const workoutType = i % 3 === 0 ? 'push' : i % 3 === 1 ? 'pull' : 'legs';
      days.push(generateAdaptiveWorkout(params, workoutType));
    }
  }

  return days;
}

export function regenerateWorkoutWithFocus(
  profile: UserProfile,
  workoutType: 'push' | 'pull' | 'legs' | 'full' | 'upper',
  duration: number,
  focusMuscles: string[]
): WorkoutDay {
  const hasGymAccess = profile.selectedAmenities && profile.selectedAmenities.length > 0;
  const bodyweightOnly = !hasGymAccess;
  
  const params: WorkoutParameters = {
    goal: profile.goals?.[0] || 'maintain',
    activityLevel: profile.activityLevel,
    metabolism: profile.metabolism,
    duration,
    split: profile.workoutSplit,
    daysPerWeek: profile.daysPerWeek,
    workoutPreference: profile.workoutPreference,
    focusMuscles,
    bodyweightOnly,
    availableEquipment: profile.selectedAmenities || [],
  };

  return generateAdaptiveWorkout(params, workoutType);
}
