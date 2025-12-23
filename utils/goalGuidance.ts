import { Gender, UnitPreference } from '@/types/user';

export interface GoalRecommendation {
  recommendedRange: { min: number; max: number };
  suggestedGoal: number;
  timelineWeeks: number;
  notes: string[];
  safetyTips: string[];
}

export function generateRealisticGoals(params: {
  age: number;
  gender: Gender;
  weight: number;
  height: number;
  currentBodyfat?: number;
  targetBodyfat?: number;
  activityLevel: string;
  unitPreference: UnitPreference;
}): GoalRecommendation {
  const { age, gender, weight, currentBodyfat, targetBodyfat, activityLevel, unitPreference } = params;

  const weightInKg = unitPreference === 'imperial' ? weight * 0.453592 : weight;
  
  let recommendedRange = { min: 10, max: 25 };
  if (gender === 'male') {
    if (age < 30) recommendedRange = { min: 10, max: 20 };
    else if (age < 50) recommendedRange = { min: 12, max: 22 };
    else recommendedRange = { min: 15, max: 25 };
  } else {
    if (age < 30) recommendedRange = { min: 18, max: 28 };
    else if (age < 50) recommendedRange = { min: 20, max: 30 };
    else recommendedRange = { min: 22, max: 32 };
  }

  const suggestedGoal = (recommendedRange.min + recommendedRange.max) / 2;

  let weeklyFatLossRate = 0.5;
  if (activityLevel === 'active') weeklyFatLossRate = 0.75;
  else if (activityLevel === 'sedentary') weeklyFatLossRate = 0.25;

  let timelineWeeks = 12;
  if (currentBodyfat && targetBodyfat) {
    const bodyfatToLose = currentBodyfat - targetBodyfat;
    const fatMassToLose = (weightInKg * (bodyfatToLose / 100));
    timelineWeeks = Math.ceil(fatMassToLose / (weeklyFatLossRate * 0.453592));
  }

  const notes = [];
  const safetyTips = [];

  if (currentBodyfat && currentBodyfat > recommendedRange.max + 5) {
    notes.push('Your current bodyfat is above the healthy range. Focus on gradual fat loss with strength training.');
  } else if (currentBodyfat && currentBodyfat < recommendedRange.min - 2) {
    notes.push('Your current bodyfat is below the typical healthy range. Consider maintaining or building muscle.');
    safetyTips.push('Very low bodyfat can affect hormone function and energy levels.');
  } else {
    notes.push('Your current bodyfat is within a healthy range.');
  }

  if (targetBodyfat && (targetBodyfat < recommendedRange.min - 3 || targetBodyfat > recommendedRange.max + 5)) {
    notes.push(`Target bodyfat of ${targetBodyfat}% is outside typical healthy range (${recommendedRange.min}-${recommendedRange.max}%). Consider adjusting.`);
  }

  safetyTips.push('Aim for 0.5-1% bodyfat loss per month for sustainable results.');
  safetyTips.push('Combine strength training with nutrition adjustments.');
  safetyTips.push('Monitor energy levels, sleep, and recovery.');

  if (age > 50) {
    safetyTips.push('Prioritize joint-friendly exercises and adequate rest days.');
  }

  if (timelineWeeks > 52) {
    notes.push('This is a long-term goal. Break it into smaller 12-week phases.');
  }

  return {
    recommendedRange,
    suggestedGoal,
    timelineWeeks: Math.min(timelineWeeks, 52),
    notes,
    safetyTips,
  };
}
