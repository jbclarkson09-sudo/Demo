import { UserProfile, WorkoutPlan, WorkoutDay, Exercise, PerformanceCue, WorkoutSplit, Goal } from '@/types/user';

function generatePlanName(profile: UserProfile): string {
  const primaryGoal = profile.goals && profile.goals.length > 0 ? profile.goals[0] : 'maintain';
  const metabolism = profile.metabolism;
  
  const goalNames: Record<Goal, string> = {
    lose: 'Fat Loss',
    maintain: 'Maintenance',
    gain: 'Muscle Gain',
    recomposition: 'Recomposition',
    strength: 'Strength Building',
    endurance: 'Endurance Training',
    powerbuilding: 'Powerbuilding',
    bodybuilding: 'Bodybuilding',
  };
  
  const metabolismSuffix: Record<string, string> = {
    clinically_slow: 'Metabolic Support Edition',
    slow: 'Optimized Metabolism',
    average: 'Balanced Plan',
    fast: 'Fast Metabolism Edition',
    clinically_fast: 'Enhanced Metabolism',
  };
  
  const goalName = goalNames[primaryGoal];
  const metSuffix = metabolismSuffix[metabolism];
  
  const amenitiesCount = profile.selectedAmenities?.length || 0;
  if (amenitiesCount < 5) {
    return `${goalName} — Limited Equipment Focus`;
  }
  
  if (profile.favoriteLift) {
    return `${goalName} — ${profile.favoriteLift} Focused`;
  }
  
  return `${goalName} — ${metSuffix}`;
}

function generatePerformanceCues(exerciseName: string, complexity: 'simple' | 'advanced'): PerformanceCue[] {
  const simpleCues: PerformanceCue[] = [
    { id: '1', title: 'Tempo', description: 'Control the movement: 2-3 seconds down, 1 second up' },
  ];
  
  const advancedCues: PerformanceCue[] = [
    { id: '1', title: 'Tempo', description: 'Eccentric: 3s down | Concentric: 1s up | Pause briefly at contraction' },
    { id: '2', title: 'Form', description: 'Maintain tension throughout the range of motion. Focus on the mind-muscle connection' },
  ];
  
  if (exerciseName.toLowerCase().includes('squat')) {
    return complexity === 'simple'
      ? [{ id: '1', title: 'Depth', description: 'Break parallel — thighs at least parallel to ground' }]
      : [
          { id: '1', title: 'Depth', description: 'Break parallel. Aim for hip crease below knee level' },
          { id: '2', title: 'Breathing', description: 'Brace core at top. Hold breath during descent and ascent' },
        ];
  }
  
  if (exerciseName.toLowerCase().includes('bench') || exerciseName.toLowerCase().includes('press')) {
    return complexity === 'simple'
      ? [{ id: '1', title: 'Control', description: 'Lower slowly, press explosively' }]
      : [
          { id: '1', title: 'Arc Path', description: 'Bar path: slight arc from chest to over shoulders' },
          { id: '2', title: 'Leg Drive', description: 'Push through the floor with your feet for stability' },
        ];
  }
  
  if (exerciseName.toLowerCase().includes('deadlift')) {
    return complexity === 'simple'
      ? [{ id: '1', title: 'Back Position', description: 'Keep back neutral throughout the lift' }]
      : [
          { id: '1', title: 'Setup', description: 'Hips higher than knees. Bar over mid-foot. Lats engaged' },
          { id: '2', title: 'Pull', description: 'Drive through heels. Extend hips and knees simultaneously' },
        ];
  }
  
  return complexity === 'simple' ? simpleCues : advancedCues;
}

function generateExercises(
  split: WorkoutSplit,
  dayType: string,
  profile: UserProfile,
  dayIndex: number,
  duration?: number,
  focusMuscles?: string[]
): Exercise[] {
  const complexity = 'simple' as 'simple' | 'advanced';
  const experienceLevel = 'beginner';
  const amenities = profile.selectedAmenities || [];
  const favoriteLift = profile.favoriteLift;
  const primaryGoal = profile.goals && profile.goals.length > 0 ? profile.goals[0] : 'maintain';
  
  const hasBench = amenities.some(a => a.toLowerCase().includes('bench'));
  const hasSquatRack = amenities.some(a => a.toLowerCase().includes('squat'));
  const hasCables = amenities.some(a => a.toLowerCase().includes('cable'));
  const hasPullup = amenities.some(a => a.toLowerCase().includes('pull'));
  const hasMachines = amenities.length > 5;
  const hasDbBells = amenities.some(a => a.toLowerCase().includes('dumbbell'));
  
  const exercises: Exercise[] = [];
  let exerciseId = 1;
  
  const isHypertrophyFocus = ['gain', 'bodybuilding', 'powerbuilding'].includes(primaryGoal);
  const isStrengthFocus = ['strength', 'powerbuilding'].includes(primaryGoal);
  const isEnduranceFocus = primaryGoal === 'endurance';
  
  const targetDuration = duration || 60;
  const shouldPrioritizeCompounds = targetDuration < 45;
  const canAddAccessories = targetDuration >= 60;
  
  if (dayType === 'push' || dayType === 'chest') {
    const focusChest = !focusMuscles || focusMuscles.length === 0 || focusMuscles.includes('Chest');
    const focusShoulders = !focusMuscles || focusMuscles.length === 0 || focusMuscles.includes('Shoulders');
    const focusTriceps = !focusMuscles || focusMuscles.length === 0 || focusMuscles.includes('Triceps');
    
    if ((hasBench || favoriteLift === 'Bench Press') && focusChest) {
      const sets = isStrengthFocus ? 5 : (experienceLevel === 'beginner' ? 3 : 4);
      const reps = isStrengthFocus ? '3-5' : (isHypertrophyFocus ? '8-12' : '8-10');
      exercises.push({
        id: String(exerciseId++),
        name: dayIndex % 2 === 0 ? 'Barbell Bench Press' : 'Incline Barbell Bench Press',
        sets,
        reps,
        rest: '2-3 min',
        notes: favoriteLift === 'Bench Press' ? 'Your favorite — push maximum effort!' : undefined,
        performanceCues: generatePerformanceCues('Bench Press', complexity),
      });
    }
    
    if (hasDbBells) {
      exercises.push({
        id: String(exerciseId++),
        name: dayIndex % 2 === 0 ? 'Dumbbell Incline Press' : 'Flat Dumbbell Press',
        sets: isHypertrophyFocus ? 4 : 3,
        reps: isHypertrophyFocus ? '10-12' : '8-10',
        rest: '90s',
        performanceCues: generatePerformanceCues('Dumbbell Press', complexity),
      });
    }
    
    if (hasCables) {
      exercises.push({
        id: String(exerciseId++),
        name: 'Cable Flyes',
        sets: 3,
        reps: isHypertrophyFocus ? '12-15' : '10-12',
        rest: '60-75s',
        performanceCues: generatePerformanceCues('Cable Flyes', complexity),
      });
    }
    
    exercises.push({
      id: String(exerciseId++),
      name: dayIndex % 2 === 0 ? 'Overhead Barbell Press' : 'Dumbbell Shoulder Press',
      sets: isStrengthFocus ? 4 : 3,
      reps: isStrengthFocus ? '5-6' : '8-10',
      rest: '2 min',
      performanceCues: generatePerformanceCues('Overhead Press', complexity),
    });
    
    if (hasMachines || hasCables) {
      exercises.push({
        id: String(exerciseId++),
        name: 'Lateral Raises',
        sets: 3,
        reps: '12-15',
        rest: '60s',
        performanceCues: generatePerformanceCues('Lateral Raises', complexity),
      });
    }
    
    if (hasCables) {
      exercises.push({
        id: String(exerciseId++),
        name: dayIndex % 2 === 0 ? 'Tricep Pushdowns' : 'Overhead Cable Extensions',
        sets: 3,
        reps: '12-15',
        rest: '60s',
        performanceCues: generatePerformanceCues('Tricep Pushdowns', complexity),
      });
    }
    
    exercises.push({
      id: String(exerciseId++),
      name: 'Dips',
      sets: 3,
      reps: isHypertrophyFocus ? '10-12' : '8-10',
      rest: '90s',
      notes: 'Weighted if possible',
      performanceCues: generatePerformanceCues('Dips', complexity),
    });
  }
  
  if (dayType === 'pull' || dayType === 'back') {
    if (favoriteLift === 'Deadlift') {
      const sets = isStrengthFocus ? 5 : 4;
      const reps = isStrengthFocus ? '3-5' : '5-6';
      exercises.push({
        id: String(exerciseId++),
        name: dayIndex % 2 === 0 ? 'Conventional Deadlifts' : 'Romanian Deadlifts',
        sets,
        reps,
        rest: '3-4 min',
        notes: 'Your favorite lift — perfect form!',
        performanceCues: generatePerformanceCues('Deadlifts', complexity),
      });
    }
    
    if (hasPullup || favoriteLift === 'Pull-ups') {
      exercises.push({
        id: String(exerciseId++),
        name: dayIndex % 2 === 0 ? 'Wide-Grip Pull-ups' : 'Close-Grip Chin-ups',
        sets: experienceLevel === 'beginner' ? 3 : 4,
        reps: isHypertrophyFocus ? '8-10' : '6-8',
        rest: '2-3 min',
        notes: favoriteLift === 'Pull-ups' ? 'Your favorite!' : 'Weighted if possible',
        performanceCues: generatePerformanceCues('Pull-ups', complexity),
      });
    }
    
    exercises.push({
      id: String(exerciseId++),
      name: dayIndex % 2 === 0 ? 'Barbell Rows' : 'T-Bar Rows',
      sets: 4,
      reps: isHypertrophyFocus ? '10-12' : '8-10',
      rest: '2 min',
      performanceCues: generatePerformanceCues('Barbell Rows', complexity),
    });
    
    if (hasCables) {
      exercises.push({
        id: String(exerciseId++),
        name: dayIndex % 2 === 0 ? 'Cable Rows' : 'Lat Pulldowns',
        sets: 3,
        reps: isHypertrophyFocus ? '12-15' : '10-12',
        rest: '90s',
        performanceCues: generatePerformanceCues('Cable Rows', complexity),
      });
    }
    
    if (hasCables || hasMachines) {
      exercises.push({
        id: String(exerciseId++),
        name: 'Face Pulls',
        sets: 3,
        reps: '15-20',
        rest: '60s',
        notes: 'Focus on rear delts',
        performanceCues: generatePerformanceCues('Face Pulls', complexity),
      });
    }
    
    exercises.push({
      id: String(exerciseId++),
      name: dayIndex % 2 === 0 ? 'Barbell Curls' : 'Dumbbell Hammer Curls',
      sets: 3,
      reps: '10-12',
      rest: '60s',
      performanceCues: generatePerformanceCues('Bicep Curls', complexity),
    });
    
    if (hasCables) {
      exercises.push({
        id: String(exerciseId++),
        name: 'Cable Curls',
        sets: 3,
        reps: '12-15',
        rest: '60s',
        performanceCues: generatePerformanceCues('Cable Curls', complexity),
      });
    }
  }
  
  if (dayType === 'legs' || dayType === 'lower') {
    if (hasSquatRack || favoriteLift === 'Squat') {
      const sets = isStrengthFocus ? 5 : (experienceLevel === 'beginner' ? 3 : 4);
      const reps = isStrengthFocus ? '3-5' : (isHypertrophyFocus ? '8-12' : '8-10');
      exercises.push({
        id: String(exerciseId++),
        name: dayIndex % 2 === 0 ? 'Barbell Back Squats' : 'Front Squats',
        sets,
        reps,
        rest: '3 min',
        notes: favoriteLift === 'Squat' ? 'Your favorite — go deep!' : 'Break parallel',
        performanceCues: generatePerformanceCues('Squats', complexity),
      });
    }
    
    if (!favoriteLift || favoriteLift !== 'Deadlift') {
      exercises.push({
        id: String(exerciseId++),
        name: 'Romanian Deadlifts',
        sets: 3,
        reps: '8-10',
        rest: '2 min',
        performanceCues: generatePerformanceCues('Deadlifts', complexity),
      });
    }
    
    if (hasMachines) {
      exercises.push({
        id: String(exerciseId++),
        name: 'Leg Press',
        sets: isHypertrophyFocus ? 4 : 3,
        reps: isHypertrophyFocus ? '12-15' : '10-12',
        rest: '90s',
        performanceCues: generatePerformanceCues('Leg Press', complexity),
      });
      
      exercises.push({
        id: String(exerciseId++),
        name: dayIndex % 2 === 0 ? 'Leg Curls' : 'Seated Leg Curls',
        sets: 3,
        reps: '12-15',
        rest: '60-75s',
        performanceCues: generatePerformanceCues('Leg Curls', complexity),
      });
      
      exercises.push({
        id: String(exerciseId++),
        name: 'Leg Extensions',
        sets: 3,
        reps: '12-15',
        rest: '60s',
        notes: 'Control the eccentric',
        performanceCues: generatePerformanceCues('Leg Extensions', complexity),
      });
    }
    
    exercises.push({
      id: String(exerciseId++),
      name: 'Walking Lunges',
      sets: 3,
      reps: '10-12 each leg',
      rest: '90s',
      notes: 'Weighted if possible',
      performanceCues: generatePerformanceCues('Lunges', complexity),
    });
    
    exercises.push({
      id: String(exerciseId++),
      name: dayIndex % 2 === 0 ? 'Standing Calf Raises' : 'Seated Calf Raises',
      sets: 4,
      reps: '15-20',
      rest: '60s',
      performanceCues: generatePerformanceCues('Calf Raises', complexity),
    });
  }
  
  if (dayType === 'upper') {
    exercises.push({
      id: String(exerciseId++),
      name: 'Bench Press',
      sets: 4,
      reps: '8-10',
      rest: '2 min',
      performanceCues: generatePerformanceCues('Bench Press', complexity),
    });
    
    exercises.push({
      id: String(exerciseId++),
      name: 'Barbell Rows',
      sets: 4,
      reps: '8-10',
      rest: '2 min',
      performanceCues: generatePerformanceCues('Barbell Rows', complexity),
    });
    
    exercises.push({
      id: String(exerciseId++),
      name: 'Overhead Press',
      sets: 3,
      reps: '8-10',
      rest: '90s',
      performanceCues: generatePerformanceCues('Overhead Press', complexity),
    });
    
    if (hasPullup) {
      exercises.push({
        id: String(exerciseId++),
        name: 'Pull-ups',
        sets: 3,
        reps: '8-10',
        rest: '2 min',
        performanceCues: generatePerformanceCues('Pull-ups', complexity),
      });
    }
    
    if (hasCables) {
      exercises.push({
        id: String(exerciseId++),
        name: 'Cable Flyes',
        sets: 3,
        reps: '12-15',
        rest: '60s',
        performanceCues: generatePerformanceCues('Cable Flyes', complexity),
      });
    }
    
    exercises.push({
      id: String(exerciseId++),
      name: 'Dips',
      sets: 3,
      reps: '10-12',
      rest: '90s',
      performanceCues: generatePerformanceCues('Dips', complexity),
    });
    
    exercises.push({
      id: String(exerciseId++),
      name: 'Barbell Curls',
      sets: 3,
      reps: '10-12',
      rest: '60s',
      performanceCues: generatePerformanceCues('Bicep Curls', complexity),
    });
  }
  
  if (dayType === 'full') {
    exercises.push({
      id: String(exerciseId++),
      name: 'Squats',
      sets: 4,
      reps: '8-10',
      rest: '2-3 min',
      performanceCues: generatePerformanceCues('Squats', complexity),
    });
    
    exercises.push({
      id: String(exerciseId++),
      name: dayIndex % 3 === 0 ? 'Bench Press' : (dayIndex % 3 === 1 ? 'Incline Dumbbell Press' : 'Dips'),
      sets: 3,
      reps: '8-10',
      rest: '2 min',
      performanceCues: generatePerformanceCues('Bench Press', complexity),
    });
    
    exercises.push({
      id: String(exerciseId++),
      name: dayIndex % 3 === 0 ? 'Barbell Rows' : (dayIndex % 3 === 1 ? 'Pull-ups' : 'Cable Rows'),
      sets: 3,
      reps: '8-10',
      rest: '2 min',
      performanceCues: generatePerformanceCues('Barbell Rows', complexity),
    });
    
    exercises.push({
      id: String(exerciseId++),
      name: 'Romanian Deadlifts',
      sets: 3,
      reps: '8-10',
      rest: '2 min',
      performanceCues: generatePerformanceCues('Deadlifts', complexity),
    });
    
    exercises.push({
      id: String(exerciseId++),
      name: 'Overhead Press',
      sets: 3,
      reps: '8-10',
      rest: '90s',
      performanceCues: generatePerformanceCues('Overhead Press', complexity),
    });
    
    if (hasMachines) {
      exercises.push({
        id: String(exerciseId++),
        name: 'Leg Curls',
        sets: 3,
        reps: '12-15',
        rest: '60s',
        performanceCues: generatePerformanceCues('Leg Curls', complexity),
      });
    }
    
    exercises.push({
      id: String(exerciseId++),
      name: 'Plank',
      sets: 3,
      reps: '45-60s',
      rest: '60s',
      performanceCues: generatePerformanceCues('Plank', complexity),
    });
  }
  
  if (dayType === 'shoulders') {
    exercises.push({
      id: String(exerciseId++),
      name: 'Overhead Barbell Press',
      sets: 4,
      reps: isStrengthFocus ? '5-6' : '8-10',
      rest: '2-3 min',
      performanceCues: generatePerformanceCues('Overhead Press', complexity),
    });
    
    exercises.push({
      id: String(exerciseId++),
      name: 'Dumbbell Lateral Raises',
      sets: 4,
      reps: '12-15',
      rest: '60s',
      performanceCues: generatePerformanceCues('Lateral Raises', complexity),
    });
    
    if (hasCables) {
      exercises.push({
        id: String(exerciseId++),
        name: 'Face Pulls',
        sets: 4,
        reps: '15-20',
        rest: '60s',
        performanceCues: generatePerformanceCues('Face Pulls', complexity),
      });
    }
    
    exercises.push({
      id: String(exerciseId++),
      name: 'Dumbbell Front Raises',
      sets: 3,
      reps: '12-15',
      rest: '60s',
      performanceCues: generatePerformanceCues('Front Raises', complexity),
    });
    
    exercises.push({
      id: String(exerciseId++),
      name: 'Reverse Pec Deck',
      sets: 3,
      reps: '12-15',
      rest: '60s',
      notes: 'Target rear delts',
      performanceCues: generatePerformanceCues('Reverse Flyes', complexity),
    });
  }
  
  if (dayType === 'arms') {
    exercises.push({
      id: String(exerciseId++),
      name: 'Barbell Curls',
      sets: 4,
      reps: '8-10',
      rest: '90s',
      performanceCues: generatePerformanceCues('Bicep Curls', complexity),
    });
    
    if (hasCables) {
      exercises.push({
        id: String(exerciseId++),
        name: 'Tricep Pushdowns',
        sets: 4,
        reps: '10-12',
        rest: '90s',
        performanceCues: generatePerformanceCues('Tricep Pushdowns', complexity),
      });
    }
    
    exercises.push({
      id: String(exerciseId++),
      name: 'Hammer Curls',
      sets: 3,
      reps: '10-12',
      rest: '60s',
      performanceCues: generatePerformanceCues('Hammer Curls', complexity),
      });
    
    exercises.push({
      id: String(exerciseId++),
      name: 'Overhead Dumbbell Extension',
      sets: 3,
      reps: '10-12',
      rest: '60s',
      performanceCues: generatePerformanceCues('Overhead Extension', complexity),
    });
    
    if (hasCables) {
      exercises.push({
        id: String(exerciseId++),
        name: 'Cable Curls',
        sets: 3,
        reps: '12-15',
        rest: '60s',
        performanceCues: generatePerformanceCues('Cable Curls', complexity),
      });
    }
    
    exercises.push({
      id: String(exerciseId++),
      name: 'Skull Crushers',
      sets: 3,
      reps: '10-12',
      rest: '60s',
      performanceCues: generatePerformanceCues('Skull Crushers', complexity),
    });
  }
  
  return exercises;
}

function generateWorkoutDays(split: WorkoutSplit, profile: UserProfile): WorkoutDay[] {
  const days: WorkoutDay[] = [];
  const daysPerWeek = profile.daysPerWeek || 3;
  
  switch (split) {
    case 'full_body':
      for (let i = 0; i < Math.min(daysPerWeek, 3); i++) {
        const dayLabels = ['A', 'B', 'C'];
        days.push({ 
          dayName: `Full Body ${dayLabels[i]} • Day ${i + 1}`, 
          exercises: generateExercises(split, 'full', profile, i) 
        });
      }
      if (daysPerWeek > 3) {
        days.push({ dayName: 'Rest Day', exercises: [] });
      }
      break;
      
    case 'upper_lower':
      const ulCycles = Math.ceil(daysPerWeek / 2);
      for (let i = 0; i < ulCycles && days.length < daysPerWeek; i++) {
        days.push({ 
          dayName: `Upper Body ${i % 2 === 0 ? 'A' : 'B'} • Day ${days.length + 1}`, 
          exercises: generateExercises(split, 'upper', profile, i) 
        });
        if (days.length < daysPerWeek) {
          days.push({ 
            dayName: `Lower Body ${i % 2 === 0 ? 'A' : 'B'} • Day ${days.length + 1}`, 
            exercises: generateExercises(split, 'lower', profile, i) 
          });
        }
      }
      if (daysPerWeek > 4) {
        days.push({ dayName: 'Rest Day', exercises: [] });
      }
      break;
      
    case 'push_pull_legs':
      const pplCycles = Math.ceil(daysPerWeek / 3);
      for (let i = 0; i < pplCycles && days.length < daysPerWeek; i++) {
        if (days.length < daysPerWeek) {
          days.push({ 
            dayName: `Push • Day ${days.length + 1}`, 
            exercises: generateExercises(split, 'push', profile, i) 
          });
        }
        if (days.length < daysPerWeek) {
          days.push({ 
            dayName: `Pull • Day ${days.length + 1}`, 
            exercises: generateExercises(split, 'pull', profile, i) 
          });
        }
        if (days.length < daysPerWeek) {
          days.push({ 
            dayName: `Legs • Day ${days.length + 1}`, 
            exercises: generateExercises(split, 'legs', profile, i) 
          });
        }
      }
      if (daysPerWeek === 4 || daysPerWeek === 5) {
        days.push({ dayName: 'Rest Day', exercises: [] });
      }
      break;
      
    case 'bro_split':
      const broSplitOrder = [
        { name: 'Chest', type: 'chest' },
        { name: 'Back', type: 'back' },
        { name: 'Legs', type: 'legs' },
        { name: 'Shoulders', type: 'shoulders' },
        { name: 'Arms', type: 'arms' },
      ];
      
      for (let i = 0; i < Math.min(daysPerWeek, 5); i++) {
        const workout = broSplitOrder[i];
        days.push({ 
          dayName: `${workout.name} • Day ${i + 1}`, 
          exercises: generateExercises(split, workout.type, profile, i) 
        });
      }
      if (daysPerWeek > 5) {
        days.push({ dayName: 'Rest Day', exercises: [] });
      }
      break;
      
    default:
      days.push({ 
        dayName: 'Workout Day', 
        exercises: generateExercises(split, 'full', profile, 0) 
      });
  }
  
  return days;
}

export function generateAdaptiveWorkoutPlan(profile: UserProfile): WorkoutPlan {
  const planName = generatePlanName(profile);
  const split = profile.workoutSplit;
  const days = generateWorkoutDays(split, profile);
  
  const primaryGoal = profile.goals && profile.goals.length > 0 ? profile.goals[0] : 'maintain';
  
  const descriptions: Record<Goal, string> = {
    lose: 'Designed to maximize fat loss while preserving muscle mass. Higher rep ranges with moderate rest periods.',
    maintain: 'Balanced program to maintain your current physique and strength levels.',
    gain: 'Progressive overload focused program for maximum muscle growth.',
    recomposition: 'Strategic approach to building muscle while reducing body fat simultaneously.',
    strength: 'Heavy compound movements focused on increasing your 1RM across all major lifts.',
    endurance: 'High volume, lower weight program designed to improve muscular endurance.',
    powerbuilding: 'Hybrid of powerlifting and bodybuilding for strength and aesthetics.',
    bodybuilding: 'Hypertrophy-focused program with isolation work for symmetry and size.',
  };
  
  return {
    id: Date.now().toString(),
    name: planName,
    description: descriptions[primaryGoal],
    split,
    days,
    generatedAt: new Date().toISOString(),
  };
}

export function regeneratePlan(profile: UserProfile): WorkoutPlan {
  return generateAdaptiveWorkoutPlan(profile);
}
