import { UserProfile, Macros, ActivityLevel, Metabolism, UnitPreference } from '@/types/user';

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
};

const DAILY_ACTIVITY_MULTIPLIERS = {
  low: 1.0,
  moderate: 1.05,
  high: 1.1,
};

const METABOLISM_MULTIPLIERS: Record<Metabolism, number> = {
  clinically_slow: 0.85,
  slow: 0.93,
  average: 1.0,
  fast: 1.07,
  clinically_fast: 1.15,
};

export function calculateBMI(weight: number, height: number, unitPreference: UnitPreference = 'metric'): number {
  if (!weight || !height || isNaN(weight) || isNaN(height)) {
    return 0;
  }
  if (weight <= 0 || height <= 0) {
    return 0;
  }
  
  let weightInKg = weight;
  let heightInM = height / 100;
  
  if (unitPreference === 'imperial') {
    weightInKg = weight / 2.20462;
    heightInM = (height * 2.54) / 100;
  }
  
  const bmi = weightInKg / (heightInM * heightInM);
  return Math.round(bmi * 10) / 10;
}

export function estimateBodyFatPercentage(
  weight: number,
  height: number,
  age: number,
  gender: 'male' | 'female',
  unitPreference: UnitPreference = 'metric'
): number {
  const bmi = calculateBMI(weight, height, unitPreference);
  if (!bmi || bmi <= 0) return 0;

  let bodyfat = 0;
  if (gender === 'male') {
    bodyfat = (1.20 * bmi) + (0.23 * age) - 16.2;
  } else {
    bodyfat = (1.20 * bmi) + (0.23 * age) - 5.4;
  }

  return Math.max(3, Math.min(50, Math.round(bodyfat * 10) / 10));
}

export function calculateLeanBodyMass(weight: number, bodyfat: number, unitPreference: UnitPreference = 'metric'): number {
  if (!weight || !bodyfat || isNaN(weight) || isNaN(bodyfat)) {
    return weight;
  }
  if (weight <= 0) return 0;

  let weightInKg = weight;
  if (unitPreference === 'imperial') {
    weightInKg = weight / 2.20462;
  }

  const lbm = weightInKg * (1 - bodyfat / 100);
  
  if (unitPreference === 'imperial') {
    return Math.round(lbm * 2.20462 * 10) / 10;
  }
  
  return Math.round(lbm * 10) / 10;
}

export function calculateBMRWithBodyFat(
  weight: number,
  bodyfat: number | undefined,
  height: number,
  age: number,
  gender: 'male' | 'female',
  unitPreference: UnitPreference = 'metric'
): number {
  if (!weight || !height || !age || isNaN(weight) || isNaN(height) || isNaN(age)) {
    return 0;
  }
  if (weight <= 0 || height <= 0 || age <= 0) {
    return 0;
  }

  let weightInKg = weight;
  let heightInCm = height;
  
  if (unitPreference === 'imperial') {
    weightInKg = weight / 2.20462;
    heightInCm = height * 2.54;
  }

  if (bodyfat && bodyfat > 0) {
    const lbm = calculateLeanBodyMass(weight, bodyfat, unitPreference);
    const lbmInKg = unitPreference === 'imperial' ? lbm / 2.20462 : lbm;
    
    const bmr = 370 + (21.6 * lbmInKg);
    return Math.max(0, Math.round(bmr));
  }

  let bmr = 0;
  if (gender === 'male') {
    bmr = 10 * weightInKg + 6.25 * heightInCm - 5 * age + 5;
  } else {
    bmr = 10 * weightInKg + 6.25 * heightInCm - 5 * age - 161;
  }
  
  return Math.max(0, Math.round(bmr));
}

export function calculateBMR(weight: number, height: number, age: number, gender: 'male' | 'female', unitPreference: UnitPreference = 'metric'): number {
  return calculateBMRWithBodyFat(weight, undefined, height, age, gender, unitPreference);
}

export function calculateTDEE(
  bmr: number,
  activityLevel: ActivityLevel,
  dailyActivityLevel: 'low' | 'moderate' | 'high' = 'moderate',
  metabolism: Metabolism = 'average'
): number {
  if (!bmr || isNaN(bmr) || bmr <= 0) {
    return 0;
  }
  
  const workoutMultiplier = ACTIVITY_MULTIPLIERS[activityLevel];
  const dailyMultiplier = DAILY_ACTIVITY_MULTIPLIERS[dailyActivityLevel];
  const metabolismMultiplier = METABOLISM_MULTIPLIERS[metabolism];
  
  const tdee = bmr * workoutMultiplier * dailyMultiplier * metabolismMultiplier;
  return Math.max(0, Math.round(tdee));
}

export function calculateBaselineTDEE(
  bmr: number,
  activityLevel: ActivityLevel,
  metabolism: Metabolism
): number {
  if (!bmr || isNaN(bmr) || bmr <= 0) {
    return 0;
  }
  
  const activityMultiplier = ACTIVITY_MULTIPLIERS[activityLevel];
  const metabolismMultiplier = METABOLISM_MULTIPLIERS[metabolism];
  
  const tdee = bmr * activityMultiplier * metabolismMultiplier;
  return Math.max(0, Math.round(tdee));
}

export function estimateCaloriesBurned(
  activityLevel: ActivityLevel,
  metabolism: Metabolism,
  weight: number,
  dailyActivityLevel: 'low' | 'moderate' | 'high' = 'moderate'
): number {
  if (!weight || isNaN(weight) || weight <= 0) {
    return 0;
  }
  
  const activityCalories = {
    sedentary: weight * 0.15,
    light: weight * 0.4,
    moderate: weight * 0.6,
    active: weight * 0.85,
  };
  
  const baseCaloriesBurned = activityCalories[activityLevel] || 0;
  const dailyMultiplier = DAILY_ACTIVITY_MULTIPLIERS[dailyActivityLevel];
  const metabolismMultiplier = METABOLISM_MULTIPLIERS[metabolism];
  
  const totalBurned = baseCaloriesBurned * dailyMultiplier * metabolismMultiplier;
  return Math.max(0, Math.round(totalBurned));
}

export function calculateNetCalories(
  caloriesIn: number,
  dailyTDEE: number,
  exerciseCalories: number = 0,
  stepsCalories: number = 0,
  healthSyncCalories: number = 0
): number {
  const totalExpenditure = dailyTDEE + exerciseCalories + stepsCalories + healthSyncCalories;
  const netCalories = caloriesIn - totalExpenditure;
  
  return Math.max(-4000, Math.min(4000, Math.round(netCalories)));
}

export function calculateMacros(profile: UserProfile): Macros {
  if (profile.customMacros) {
    return profile.customMacros;
  }

  const bodyFat = profile.bodyfat;
  
  const bmr = calculateBMRWithBodyFat(
    profile.weight,
    bodyFat,
    profile.height,
    profile.age,
    profile.gender,
    profile.unitPreference
  );
  
  const dailyMovement = profile.dailyMovement || profile.dailyActivityLevel || 'moderate';
  const metabolismType = profile.metabolism;
  
  const tdee = calculateTDEE(
    bmr,
    profile.activityLevel,
    dailyMovement,
    metabolismType
  );
  
  if (!tdee || isNaN(tdee) || tdee <= 0) {
    return {
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
    };
  }
  
  let weightInLbs = profile.weight;
  if (profile.unitPreference === 'metric') {
    weightInLbs = profile.weight * 2.20462;
  }
  
  if (!weightInLbs || weightInLbs <= 0) {
    console.error('Invalid body weight for macro calculation');
    return {
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
    };
  }
  
  const primaryGoal = profile.goals && profile.goals.length > 0 ? profile.goals[0] : 'maintain';
  const metabolismValue = metabolismType || 'average';
  const isHighActivity = profile.activityLevel === 'active' || profile.daysPerWeek >= 5;
  const isModerateActivity = (profile.activityLevel === 'moderate' || profile.daysPerWeek >= 3) && !isHighActivity;
  const isLowActivity = profile.activityLevel === 'sedentary' || profile.activityLevel === 'light' || profile.daysPerWeek <= 2;
  const isFastMetabolism = metabolismValue === 'fast' || metabolismValue === 'clinically_fast';
  const isSlowMetabolism = metabolismValue === 'slow' || metabolismValue === 'clinically_slow';
  const isVeryLean = bodyFat && bodyFat < 12;
  const isAdvancedAthlete = (profile.activityLevel === 'active') && profile.daysPerWeek >= 5;
  
  let targetCalories = tdee;
  let proteinGramsPerLb = 1.0;
  let fatPercentageMin = 0.25;
  let fatPercentageMax = 0.30;
  
  if (primaryGoal === 'lose') {
    targetCalories = Math.round(tdee * (isSlowMetabolism ? 0.80 : 0.85));
    
    if (isLowActivity) {
      proteinGramsPerLb = 1.0;
    } else if (isModerateActivity) {
      proteinGramsPerLb = 1.1;
    } else if (isHighActivity) {
      proteinGramsPerLb = 1.2;
    }
    
    if (isVeryLean && isAdvancedAthlete) {
      proteinGramsPerLb = Math.min(proteinGramsPerLb + 0.2, 1.5);
    }
    
    fatPercentageMin = 0.20;
    fatPercentageMax = 0.25;
    
  } else if (primaryGoal === 'gain' || primaryGoal === 'bodybuilding') {
    targetCalories = Math.round(tdee * (isFastMetabolism ? 1.15 : 1.10));
    
    if (isFastMetabolism && isHighActivity) {
      proteinGramsPerLb = 1.3;
    } else if (isFastMetabolism || isHighActivity) {
      proteinGramsPerLb = 1.2;
    } else if (isModerateActivity) {
      proteinGramsPerLb = 1.1;
    } else {
      proteinGramsPerLb = 1.0;
    }
    
    fatPercentageMin = 0.25;
    fatPercentageMax = 0.30;
    
  } else if (primaryGoal === 'recomposition') {
    targetCalories = Math.round(tdee * 1.00);
    
    if (isHighActivity) {
      proteinGramsPerLb = 1.3;
    } else if (isModerateActivity) {
      proteinGramsPerLb = 1.2;
    } else {
      proteinGramsPerLb = 1.0;
    }
    
    fatPercentageMin = 0.25;
    fatPercentageMax = 0.30;
    
  } else if (primaryGoal === 'strength' || primaryGoal === 'powerbuilding') {
    targetCalories = Math.round(tdee * (isFastMetabolism ? 1.12 : 1.08));
    
    if (isFastMetabolism && isHighActivity) {
      proteinGramsPerLb = 1.4;
    } else if (isFastMetabolism || isHighActivity) {
      proteinGramsPerLb = 1.3;
    } else if (isModerateActivity) {
      proteinGramsPerLb = 1.2;
    } else {
      proteinGramsPerLb = 1.0;
    }
    
    fatPercentageMin = 0.25;
    fatPercentageMax = 0.30;
    
  } else if (primaryGoal === 'endurance') {
    targetCalories = Math.round(tdee * 1.05);
    
    if (isHighActivity) {
      proteinGramsPerLb = 0.9;
    } else if (isModerateActivity) {
      proteinGramsPerLb = 0.85;
    } else {
      proteinGramsPerLb = 0.8;
    }
    
    fatPercentageMin = 0.25;
    fatPercentageMax = 0.35;
    
  } else {
    targetCalories = Math.round(tdee * 1.00);
    
    if (isHighActivity) {
      proteinGramsPerLb = 1.0;
    } else if (isModerateActivity) {
      proteinGramsPerLb = 0.9;
    } else {
      proteinGramsPerLb = 0.8;
    }
    
    fatPercentageMin = 0.25;
    fatPercentageMax = 0.35;
  }
  
  proteinGramsPerLb = Math.max(0.8, Math.min(1.5, proteinGramsPerLb));
  
  const minimumCalories = profile.gender === 'male' ? 1500 : 1200;
  targetCalories = Math.max(minimumCalories, targetCalories);
  
  let proteinGrams = weightInLbs * proteinGramsPerLb;
  
  if (!proteinGrams || isNaN(proteinGrams) || proteinGrams <= 0) {
    console.warn('Protein calculated as 0 or invalid, applying fallback logic');
    proteinGrams = weightInLbs * proteinGramsPerLb;
  }
  
  const minimumProtein = 80;
  if (proteinGrams < minimumProtein) {
    console.log(`Protein below minimum (${proteinGrams}g), setting to ${minimumProtein}g`);
    proteinGrams = minimumProtein;
  }
  
  const proteinCalories = proteinGrams * 4;
  
  const avgFatPercentage = (fatPercentageMin + fatPercentageMax) / 2;
  let fatCalories = targetCalories * avgFatPercentage;
  
  const minFatGrams = Math.max(weightInLbs * 0.3, 30);
  const maxFatGrams = Math.min(weightInLbs * 1.0, targetCalories * 0.35 / 9);
  
  let fatsGrams = fatCalories / 9;
  if (fatsGrams < minFatGrams) {
    fatsGrams = minFatGrams;
    fatCalories = fatsGrams * 9;
  }
  if (fatsGrams > maxFatGrams) {
    fatsGrams = maxFatGrams;
    fatCalories = fatsGrams * 9;
  }
  
  let carbsCalories = targetCalories - proteinCalories - fatCalories;
  let carbsGrams = carbsCalories / 4;
  
  const maxCarbsGrams = weightInLbs * 2.5;
  if (carbsGrams > maxCarbsGrams && !(primaryGoal === 'endurance' && isHighActivity)) {
    carbsGrams = maxCarbsGrams;
    carbsCalories = carbsGrams * 4;
  }
  
  const carbsPercentage = carbsCalories / targetCalories;
  if (carbsPercentage > 0.65) {
    const excessCarbsCalories = carbsCalories - (targetCalories * 0.60);
    carbsCalories -= excessCarbsCalories * 0.5;
    fatCalories += excessCarbsCalories * 0.5;
    carbsGrams = carbsCalories / 4;
    fatsGrams = fatCalories / 9;
  }
  
  const totalAllocatedCalories = proteinCalories + fatCalories + carbsCalories;
  if (Math.abs(totalAllocatedCalories - targetCalories) > 100) {
    const ratio = targetCalories / totalAllocatedCalories;
    carbsGrams = carbsGrams * ratio;
    carbsCalories = carbsGrams * 4;
  }
  
  proteinGrams = Math.round(proteinGrams / 5) * 5;
  carbsGrams = Math.round(carbsGrams / 5) * 5;
  fatsGrams = Math.round(fatsGrams / 5) * 5;
  
  if (!proteinGrams || proteinGrams <= 0) {
    console.error('CRITICAL: Protein is 0 after rounding, forcing minimum');
    proteinGrams = 80;
  }
  
  const finalCalories = (proteinGrams * 4) + (carbsGrams * 4) + (fatsGrams * 9);
  
  console.log(`\n=== Dynamic Macro Calculation (Realistic & Adaptive) ===`);
  console.log(`TDEE: ${tdee} kcal | Goal: ${primaryGoal}`);
  console.log(`Activity: ${profile.activityLevel} (${profile.daysPerWeek}x/week) | Metabolism: ${metabolismValue}`);
  console.log(`Bodyweight: ${weightInLbs.toFixed(1)} lb | Bodyfat: ${bodyFat ? bodyFat.toFixed(1) : 'N/A'}%`);
  console.log(`Protein Ratio: ${proteinGramsPerLb.toFixed(2)} g/lb`);
  console.log(`\nTarget Calories: ${finalCalories} kcal`);
  console.log(`  Protein: ${proteinGrams}g (${Math.round((proteinGrams * 4 / finalCalories) * 100)}%)`);
  console.log(`  Carbs: ${carbsGrams}g (${Math.round((carbsGrams * 4 / finalCalories) * 100)}%)`);
  console.log(`  Fats: ${fatsGrams}g (${Math.round((fatsGrams * 9 / finalCalories) * 100)}%)`);
  console.log(`===================================================\n`);
  
  return {
    calories: Math.max(0, Math.round(finalCalories)),
    protein: Math.max(0, proteinGrams),
    carbs: Math.max(0, carbsGrams),
    fats: Math.max(0, fatsGrams),
  };
}

export function convertWeight(weight: number, from: 'kg' | 'lb', to: 'kg' | 'lb'): number {
  if (from === to) return weight;
  if (from === 'kg' && to === 'lb') return Math.round(weight * 2.20462 * 10) / 10;
  return Math.round(weight / 2.20462 * 10) / 10;
}

export function convertHeight(height: number, from: 'cm' | 'in', to: 'cm' | 'in'): number {
  if (from === to) return height;
  if (from === 'cm' && to === 'in') return Math.round(height / 2.54 * 10) / 10;
  return Math.round(height * 2.54);
}

export function validateAge(age: number): { valid: boolean; message?: string } {
  if (age < 13) {
    return { valid: false, message: 'Unnamed Fitness Tracking Demo App is for ages 13 and up' };
  }
  if (age > 120) {
    return { valid: false, message: 'Please enter a valid age (13-120)' };
  }
  return { valid: true };
}

export function validateBodyFat(bodyfat: number): { valid: boolean; message?: string } {
  if (bodyfat < 1) {
    return { valid: false, message: 'Body fat percentage must be at least 1%' };
  }
  if (bodyfat > 80) {
    return { valid: false, message: 'Body fat percentage must be 80% or less' };
  }
  return { valid: true };
}

export function validateWeight(weight: number, unitPreference: UnitPreference): { valid: boolean; message?: string } {
  const min = unitPreference === 'metric' ? 30 : 66;
  const max = unitPreference === 'metric' ? 300 : 661;
  const unit = unitPreference === 'metric' ? 'kg' : 'lb';
  
  if (weight < min) {
    return { valid: false, message: `Weight must be at least ${min}${unit}` };
  }
  if (weight > max) {
    return { valid: false, message: `Weight must be ${max}${unit} or less` };
  }
  return { valid: true };
}

export function validateHeight(height: number, unitPreference: UnitPreference): { valid: boolean; message?: string } {
  const min = unitPreference === 'metric' ? 100 : 39;
  const max = unitPreference === 'metric' ? 272 : 107;
  const unit = unitPreference === 'metric' ? 'cm' : 'in';
  
  if (height < min) {
    return { valid: false, message: `Height must be at least ${min}${unit}` };
  }
  if (height > max) {
    return { valid: false, message: `Height must be ${max}${unit} or less` };
  }
  return { valid: true };
}
