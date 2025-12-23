import { InjuryArea } from '@/types/user';

export interface ExerciseModification {
  originalExercise: string;
  replacement: string;
  reason: string;
}

const INJURY_RESTRICTED_EXERCISES: Record<InjuryArea['area'], string[]> = {
  shoulder: [
    'Overhead Barbell Press',
    'Dumbbell Shoulder Press',
    'Arnold Press',
    'Push Press',
    'Viking Press',
    'Overhead Triceps Extension',
    'Military Press',
    'Behind the Neck Press',
    'Upright Rows',
  ],
  lower_back: [
    'Conventional Deadlifts',
    'Good Mornings',
    'Barbell Rows',
    'T-Bar Rows',
    'Deficit Deadlifts',
    'Stiff-Leg Deadlifts',
  ],
  knee: [
    'Barbell Back Squats',
    'Front Squats',
    'Bulgarian Split Squats',
    'Hack Squats',
    'Walking Lunges',
    'Leg Extensions',
    'Sissy Squats',
  ],
  wrist: [
    'Barbell Bench Press',
    'Barbell Curls',
    'EZ-Bar Curls',
    'Wrist Curls',
    'Reverse Curls',
    'Front Squats',
  ],
  elbow: [
    'Close-Grip Bench Press',
    'Skull Crushers',
    'Overhead Triceps Extension',
    'JM Press',
    'Dips',
  ],
  hip: [
    'Barbell Back Squats',
    'Bulgarian Split Squats',
    'Walking Lunges',
    'Hip Thrusts',
    'Sumo Deadlifts',
  ],
  neck: [
    'Overhead Barbell Press',
    'Shrugs',
    'Barbell Rows',
    'Behind the Neck Press',
    'Front Squats',
  ],
  ankle: [
    'Standing Calf Raises',
    'Single-Leg Calf Raises',
    'Walking Lunges',
    'Bulgarian Split Squats',
    'Box Jumps',
  ],
  other: [],
};

const SAFE_ALTERNATIVES: Record<string, string> = {
  'Overhead Barbell Press': 'Machine Shoulder Press',
  'Dumbbell Shoulder Press': 'Machine Shoulder Press',
  'Arnold Press': 'Machine Shoulder Press',
  'Push Press': 'Machine Shoulder Press',
  'Overhead Triceps Extension': 'Cable Pushdowns',
  'Upright Rows': 'Cable Lateral Raises',
  
  'Conventional Deadlifts': 'Trap Bar Deadlifts',
  'Good Mornings': 'Glute-Ham Raises',
  'Barbell Rows': 'Chest-Supported Rows',
  'T-Bar Rows': 'Machine Rows',
  'Deficit Deadlifts': 'Trap Bar Deadlifts',
  'Stiff-Leg Deadlifts': 'Leg Curls',
  
  'Barbell Back Squats': 'Leg Press',
  'Front Squats': 'Goblet Squats',
  'Bulgarian Split Squats': 'Leg Press',
  'Hack Squats': 'Leg Press',
  'Walking Lunges': 'Step-ups',
  'Leg Extensions': 'Single-Leg Press',
  'Sissy Squats': 'Leg Press',
  
  'Barbell Bench Press': 'Dumbbell Bench Press',
  'Barbell Curls': 'Dumbbell Curls',
  'EZ-Bar Curls': 'Dumbbell Curls',
  
  'Close-Grip Bench Press': 'Machine Chest Press',
  'Skull Crushers': 'Cable Pushdowns',
  'JM Press': 'Cable Pushdowns',
  'Dips': 'Cable Pushdowns',
  
  'Hip Thrusts': 'Glute Machine',
  'Sumo Deadlifts': 'Romanian Deadlifts',
  
  'Shrugs': 'Face Pulls',
  'Behind the Neck Press': 'Machine Shoulder Press',
  
  'Standing Calf Raises': 'Seated Calf Raises',
  'Single-Leg Calf Raises': 'Seated Calf Raises',
  'Box Jumps': 'Leg Press',
};

export function isExerciseSafe(exerciseName: string, injuries?: InjuryArea[]): boolean {
  if (!injuries || injuries.length === 0) return true;
  
  for (const injury of injuries) {
    const restrictedExercises = INJURY_RESTRICTED_EXERCISES[injury.area];
    if (restrictedExercises && restrictedExercises.includes(exerciseName)) {
      return false;
    }
  }
  
  return true;
}

export function getSafeAlternative(exerciseName: string, injuries?: InjuryArea[]): string | null {
  if (!injuries || injuries.length === 0) return null;
  if (isExerciseSafe(exerciseName, injuries)) return null;
  
  const alternative = SAFE_ALTERNATIVES[exerciseName];
  
  if (alternative && isExerciseSafe(alternative, injuries)) {
    return alternative;
  }
  
  return 'Bodyweight Alternative';
}

export function filterSafeExercises(exercises: string[], injuries?: InjuryArea[]): string[] {
  if (!injuries || injuries.length === 0) return exercises;
  
  return exercises.filter(exercise => isExerciseSafe(exercise, injuries));
}

export function replaceUnsafeExercises(exercises: string[], injuries?: InjuryArea[]): ExerciseModification[] {
  if (!injuries || injuries.length === 0) return [];
  
  const modifications: ExerciseModification[] = [];
  
  for (const exercise of exercises) {
    if (!isExerciseSafe(exercise, injuries)) {
      const replacement = getSafeAlternative(exercise, injuries) || 'Alternative Exercise';
      const affectedAreas = injuries
        .filter(inj => INJURY_RESTRICTED_EXERCISES[inj.area]?.includes(exercise))
        .map(inj => inj.area);
      
      modifications.push({
        originalExercise: exercise,
        replacement,
        reason: `Modified due to ${affectedAreas.join(', ')} injury`,
      });
    }
  }
  
  return modifications;
}

export function getInjuryWarningForDuration(duration: number): string | null {
  if (duration > 90) {
    return 'Workouts over 90 minutes can reduce recovery efficiency. Consider splitting this into multiple sessions for better results.';
  }
  return null;
}
