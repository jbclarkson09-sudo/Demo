import { EXERCISE_INSTRUCTIONS, ExerciseInstruction, STANDARD_EQUIPMENT } from '@/mocks/exerciseInstructions';

export const EQUIPMENT_HIERARCHY = {
  'Barbell': ['Smith Machine', 'Dumbbell', 'Kettlebell', 'Bands', 'Bodyweight'],
  'Dumbbell': ['Barbell', 'Kettlebell', 'Bands', 'Bodyweight'],
  'Cable': ['Bands', 'Dumbbell', 'Bodyweight'],
  'Smith Machine': ['Barbell', 'Dumbbell', 'Machine'],
  'Machine': ['Cable', 'Dumbbell', 'Barbell', 'Bodyweight'],
  'Bodyweight': [],
  'Bands': ['Cable', 'Dumbbell', 'Bodyweight'],
  'Bench': ['Bodyweight'],
  'Incline Bench': ['Bench', 'Bodyweight'],
  'Decline Bench': ['Bench', 'Bodyweight'],
  'Kettlebell': ['Dumbbell', 'Bands', 'Bodyweight'],
  'EZ Bar': ['Barbell', 'Dumbbell', 'Cable'],
  'Plate-Loaded': ['Dumbbell', 'Kettlebell', 'Bands'],
} as const;

export type StandardEquipment = typeof STANDARD_EQUIPMENT[number];

export interface EquipmentSubstitution {
  original: string;
  substitute: string;
  reason: string;
}

export function checkExerciseEquipmentAvailability(
  exerciseName: string,
  availableEquipment: string[]
): { available: boolean; missing: string[] } {
  const exercise = EXERCISE_INSTRUCTIONS.find(ex => ex.name === exerciseName);
  
  if (!exercise) {
    return { available: true, missing: [] };
  }
  
  if (exercise.equipment.includes('Bodyweight') && exercise.equipment.length === 1) {
    return { available: true, missing: [] };
  }
  
  const missing = exercise.equipment.filter(
    req => !availableEquipment.includes(req) && req !== 'Bodyweight'
  );
  
  return {
    available: missing.length === 0,
    missing,
  };
}

export function findBestSubstitute(
  exercise: ExerciseInstruction,
  availableEquipment: string[]
): ExerciseInstruction | null {
  const candidates = exercise.substitutes
    .map(name => EXERCISE_INSTRUCTIONS.find(ex => ex.name === name))
    .filter((ex): ex is ExerciseInstruction => ex !== undefined);
  
  const compoundPreferred = candidates
    .filter(ex => ex.exerciseType === exercise.exerciseType)
    .filter(ex => {
      const { available } = checkExerciseEquipmentAvailability(ex.name, availableEquipment);
      return available;
    });
  
  if (compoundPreferred.length > 0) {
    return compoundPreferred[0];
  }
  
  const anyAvailable = candidates.filter(ex => {
    const { available } = checkExerciseEquipmentAvailability(ex.name, availableEquipment);
    return available;
  });
  
  if (anyAvailable.length > 0) {
    return anyAvailable[0];
  }
  
  const bodyweightFallback = EXERCISE_INSTRUCTIONS.filter(
    ex => ex.category === exercise.category && 
    ex.primaryEquipment === 'Bodyweight' &&
    ex.muscles.some(muscle => exercise.muscles.includes(muscle))
  );
  
  if (bodyweightFallback.length > 0) {
    return bodyweightFallback[0];
  }
  
  return null;
}

export function filterExercisesByEquipment(
  exercises: string[],
  availableEquipment: string[]
): { 
  validExercises: string[]; 
  invalidExercises: string[]; 
  substitutions: Record<string, string>;
  warnings: string[];
} {
  const validExercises: string[] = [];
  const invalidExercises: string[] = [];
  const substitutions: Record<string, string> = {};
  const warnings: string[] = [];
  
  for (const exerciseName of exercises) {
    const exercise = EXERCISE_INSTRUCTIONS.find(ex => ex.name === exerciseName);
    
    if (!exercise) {
      console.warn(`⚠️ Exercise "${exerciseName}" not found in database`);
      continue;
    }
    
    const { available } = checkExerciseEquipmentAvailability(exerciseName, availableEquipment);
    
    if (available) {
      validExercises.push(exerciseName);
    } else {
      const substitute = findBestSubstitute(exercise, availableEquipment);
      
      if (substitute) {
        validExercises.push(substitute.name);
        substitutions[exerciseName] = substitute.name;
        console.log(
          `🔄 Substituted "${exerciseName}" (${exercise.primaryEquipment}) → "${substitute.name}" (${substitute.primaryEquipment})`
        );
      } else {
        invalidExercises.push(exerciseName);
        warnings.push(`Unable to find substitute for "${exerciseName}"`);
        console.warn(`⚠️ No suitable substitute found for "${exerciseName}"`);
      }
    }
  }
  
  return { validExercises, invalidExercises, substitutions, warnings };
}

export function getAllExercisesForEquipment(
  primaryEquipment: StandardEquipment,
  category?: 'Push' | 'Pull' | 'Legs' | 'Full Body' | 'Upper Body'
): ExerciseInstruction[] {
  let exercises = EXERCISE_INSTRUCTIONS.filter(ex => ex.primaryEquipment === primaryEquipment);
  
  if (category) {
    exercises = exercises.filter(ex => ex.category === category);
  }
  
  return exercises;
}

export function getAllExercisesForCategory(
  category: 'Push' | 'Pull' | 'Legs' | 'Full Body' | 'Upper Body',
  availableEquipment: string[],
  exerciseType?: 'compound' | 'isolation'
): ExerciseInstruction[] {
  let exercises = EXERCISE_INSTRUCTIONS.filter(ex => ex.category === category);
  
  if (exerciseType) {
    exercises = exercises.filter(ex => ex.exerciseType === exerciseType);
  }
  
  exercises = exercises.filter(ex => {
    const { available } = checkExerciseEquipmentAvailability(ex.name, availableEquipment);
    return available;
  });
  
  return exercises;
}

export function validateAndReplaceExercises(
  exerciseList: string[],
  availableEquipment: string[]
): { 
  exercises: string[]; 
  replacements: Record<string, string>; 
  warnings: string[];
} {
  const result = filterExercisesByEquipment(exerciseList, availableEquipment);
  const warnings: string[] = [];
  
  if (result.invalidExercises.length > 0) {
    warnings.push(
      `Unable to find alternatives for: ${result.invalidExercises.join(', ')}. These have been removed from your workout.`
    );
  }
  
  if (Object.keys(result.substitutions).length > 0) {
    warnings.push(
      `Some exercises were replaced to match your available equipment.`
    );
  }
  
  return {
    exercises: result.validExercises,
    replacements: result.substitutions,
    warnings,
  };
}

export function getEquipmentForWorkout(
  exerciseNames: string[]
): { required: string[]; optional: string[] } {
  const required = new Set<string>();
  const optional = new Set<string>();
  
  for (const name of exerciseNames) {
    const exercise = EXERCISE_INSTRUCTIONS.find(ex => ex.name === name);
    if (exercise) {
      required.add(exercise.primaryEquipment);
      exercise.equipment.forEach(eq => {
        if (eq !== exercise.primaryEquipment) {
          optional.add(eq);
        }
      });
    }
  }
  
  return {
    required: Array.from(required),
    optional: Array.from(optional),
  };
}

export function suggestAlternativeExercises(
  exerciseName: string,
  availableEquipment: string[],
  count: number = 3
): ExerciseInstruction[] {
  const exercise = EXERCISE_INSTRUCTIONS.find(ex => ex.name === exerciseName);
  if (!exercise) return [];
  
  const alternatives = EXERCISE_INSTRUCTIONS.filter(ex => {
    if (ex.name === exerciseName) return false;
    
    const sameCategory = ex.category === exercise.category;
    const sameMuscleGroup = ex.muscles.some(m => exercise.muscles.includes(m));
    const sameType = ex.exerciseType === exercise.exerciseType;
    const { available } = checkExerciseEquipmentAvailability(ex.name, availableEquipment);
    
    return available && sameCategory && (sameMuscleGroup || sameType);
  });
  
  alternatives.sort((a, b) => {
    let scoreA = 0;
    let scoreB = 0;
    
    if (a.exerciseType === exercise.exerciseType) scoreA += 2;
    if (b.exerciseType === exercise.exerciseType) scoreB += 2;
    
    const muscleOverlapA = a.muscles.filter(m => exercise.muscles.includes(m)).length;
    const muscleOverlapB = b.muscles.filter(m => exercise.muscles.includes(m)).length;
    scoreA += muscleOverlapA;
    scoreB += muscleOverlapB;
    
    if (a.difficulty === exercise.difficulty) scoreA += 1;
    if (b.difficulty === exercise.difficulty) scoreB += 1;
    
    return scoreB - scoreA;
  });
  
  return alternatives.slice(0, count);
}

export function smartEquipmentSubstitution(
  workout: string[],
  availableEquipment: string[]
): {
  workout: string[];
  substitutions: EquipmentSubstitution[];
  summary: string;
} {
  const substitutions: EquipmentSubstitution[] = [];
  const finalWorkout: string[] = [];
  
  for (const exerciseName of workout) {
    const exercise = EXERCISE_INSTRUCTIONS.find(ex => ex.name === exerciseName);
    if (!exercise) {
      finalWorkout.push(exerciseName);
      continue;
    }
    
    const { available, missing } = checkExerciseEquipmentAvailability(exerciseName, availableEquipment);
    
    if (available) {
      finalWorkout.push(exerciseName);
    } else {
      const substitute = findBestSubstitute(exercise, availableEquipment);
      
      if (substitute) {
        finalWorkout.push(substitute.name);
        substitutions.push({
          original: exerciseName,
          substitute: substitute.name,
          reason: `Missing equipment: ${missing.join(', ')}. Replaced with ${substitute.primaryEquipment}-based exercise.`,
        });
      } else {
        console.warn(`No substitute found for ${exerciseName}, removing from workout`);
      }
    }
  }
  
  let summary = '';
  if (substitutions.length === 0) {
    summary = 'All exercises are compatible with your available equipment.';
  } else if (substitutions.length === 1) {
    summary = '1 exercise was substituted to match your equipment.';
  } else {
    summary = `${substitutions.length} exercises were substituted to match your equipment.`;
  }
  
  return {
    workout: finalWorkout,
    substitutions,
    summary,
  };
}

export function getBodyweightAlternatives(category: 'Push' | 'Pull' | 'Legs' | 'Full Body' | 'Upper Body'): ExerciseInstruction[] {
  return EXERCISE_INSTRUCTIONS.filter(
    ex => ex.category === category && ex.primaryEquipment === 'Bodyweight'
  );
}

export function analyzeWorkoutEquipmentDemand(workout: string[]): {
  equipmentCount: Record<string, number>;
  primaryEquipment: string[];
  isMixed: boolean;
  isBodyweightFriendly: boolean;
} {
  const equipmentCount: Record<string, number> = {};
  const primaryEquipment = new Set<string>();
  
  for (const exerciseName of workout) {
    const exercise = EXERCISE_INSTRUCTIONS.find(ex => ex.name === exerciseName);
    if (exercise) {
      primaryEquipment.add(exercise.primaryEquipment);
      equipmentCount[exercise.primaryEquipment] = (equipmentCount[exercise.primaryEquipment] || 0) + 1;
    }
  }
  
  const bodyweightCount = equipmentCount['Bodyweight'] || 0;
  const totalExercises = workout.length;
  
  return {
    equipmentCount,
    primaryEquipment: Array.from(primaryEquipment),
    isMixed: primaryEquipment.size > 2,
    isBodyweightFriendly: bodyweightCount >= totalExercises * 0.5,
  };
}
