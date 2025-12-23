import { DayEntry } from '@/contexts/DailyTrackerContext';

export interface RestDayRecommendation {
  shouldRest: boolean;
  reason: string;
  severity: 'low' | 'medium' | 'high';
  tip: string;
}

export const getRestDayRecommendation = (
  entries: Record<string, DayEntry>,
  daysPerWeek: number
): RestDayRecommendation => {
  const today = new Date();
  const last7Days: DayEntry[] = [];
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    if (entries[dateStr]) {
      last7Days.push(entries[dateStr]);
    }
  }
  
  const workoutsLast7Days = last7Days.reduce((sum, entry) => sum + entry.workouts.length, 0);
  const consecutiveWorkoutDays = getConsecutiveWorkoutDays(entries);
  
  if (consecutiveWorkoutDays >= 6) {
    return {
      shouldRest: true,
      reason: 'You\'ve worked out 6+ days in a row',
      severity: 'high',
      tip: 'Your body needs recovery time to repair muscle and prevent injury. Take today off or do light stretching.',
    };
  }
  
  if (consecutiveWorkoutDays >= 4) {
    return {
      shouldRest: true,
      reason: 'You\'ve trained 4+ consecutive days',
      severity: 'medium',
      tip: 'Consider taking a rest day or doing active recovery like walking or yoga.',
    };
  }
  
  if (workoutsLast7Days > daysPerWeek + 2) {
    return {
      shouldRest: true,
      reason: 'You\'re exceeding your weekly workout goal',
      severity: 'low',
      tip: 'You\'re going strong! Consider a rest day to maintain balance and avoid burnout.',
    };
  }
  
  const todayStr = today.toISOString().split('T')[0];
  const todayEntry = entries[todayStr];
  
  if (todayEntry && todayEntry.workouts.length > 0) {
    return {
      shouldRest: false,
      reason: 'You\'ve already completed today\'s workout',
      severity: 'low',
      tip: 'Great job! Focus on nutrition and recovery for the rest of the day.',
    };
  }
  
  if (workoutsLast7Days >= daysPerWeek) {
    return {
      shouldRest: false,
      reason: 'You\'ve hit your weekly goal',
      severity: 'low',
      tip: 'You\'re on track! Any additional workout today is bonus.',
    };
  }
  
  return {
    shouldRest: false,
    reason: 'You\'re ready to train',
    severity: 'low',
    tip: 'Stay consistent with your training and you\'ll see great results!',
  };
};

const getConsecutiveWorkoutDays = (entries: Record<string, DayEntry>): number => {
  let consecutive = 0;
  const today = new Date();
  
  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const entry = entries[dateStr];
    
    if (entry && entry.workouts.length > 0) {
      consecutive++;
    } else if (i === 0) {
      continue;
    } else {
      break;
    }
  }
  
  return consecutive;
};
