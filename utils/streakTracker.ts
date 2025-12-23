import { DayEntry } from '@/contexts/DailyTrackerContext';

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  totalWorkouts: number;
  workoutsThisWeek: number;
  caloriesThisWeek: number;
  lastActiveDate: string | null;
}

export const calculateStreaks = (entries: Record<string, DayEntry>): StreakInfo => {
  const dates = Object.keys(entries).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let totalWorkouts = 0;
  let lastActiveDate: string | null = null;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().split('T')[0];
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);
  
  let workoutsThisWeek = 0;
  let caloriesThisWeek = 0;
  
  for (let i = 0; i < dates.length; i++) {
    const dateStr = dates[i];
    const entry = entries[dateStr];
    const hasActivity = entry.workouts.length > 0 || entry.totalCalories > 0;
    
    if (hasActivity) {
      if (!lastActiveDate) {
        lastActiveDate = dateStr;
      }
      totalWorkouts += entry.workouts.length;
      
      const entryDate = new Date(dateStr);
      if (entryDate >= weekAgo) {
        workoutsThisWeek += entry.workouts.length;
        caloriesThisWeek += entry.totalCalories;
      }
    }
  }
  
  let checkDate = new Date(today);
  let streakActive = true;
  
  const todayEntry = entries[todayStr];
  const yesterdayEntry = entries[yesterdayStr];
  const todayHasActivity = todayEntry && (todayEntry.workouts.length > 0 || todayEntry.totalCalories > 0);
  const yesterdayHasActivity = yesterdayEntry && (yesterdayEntry.workouts.length > 0 || yesterdayEntry.totalCalories > 0);
  
  if (!todayHasActivity && !yesterdayHasActivity) {
    streakActive = false;
  }
  
  if (streakActive) {
    if (!todayHasActivity) {
      checkDate.setDate(checkDate.getDate() - 1);
    }
    
    while (streakActive) {
      const dateStr = checkDate.toISOString().split('T')[0];
      const entry = entries[dateStr];
      const hasActivity = entry && (entry.workouts.length > 0 || entry.totalCalories > 0);
      
      if (hasActivity) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        streakActive = false;
      }
    }
  }
  
  tempStreak = 0;
  for (let i = 0; i < dates.length; i++) {
    const dateStr = dates[i];
    const entry = entries[dateStr];
    const hasActivity = entry.workouts.length > 0 || entry.totalCalories > 0;
    
    if (hasActivity) {
      tempStreak++;
      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
      }
    } else {
      if (i > 0) {
        const prevDate = new Date(dates[i - 1]);
        const currDate = new Date(dateStr);
        const daysDiff = Math.floor((prevDate.getTime() - currDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysDiff > 1) {
          tempStreak = 0;
        }
      }
    }
  }
  
  return {
    currentStreak,
    longestStreak,
    totalWorkouts,
    workoutsThisWeek,
    caloriesThisWeek,
    lastActiveDate,
  };
};

export const getStreakMessage = (streak: number): string => {
  if (streak === 0) return 'Start your journey today!';
  if (streak === 1) return 'Great start!';
  if (streak < 7) return 'Building momentum!';
  if (streak < 14) return 'One week strong!';
  if (streak < 30) return 'Crushing it!';
  if (streak < 60) return 'Unstoppable!';
  if (streak < 100) return 'Legendary consistency!';
  return 'Hall of Fame!';
};

export const getWeeklyGoalProgress = (workoutsThisWeek: number, targetWorkouts: number): number => {
  return Math.min((workoutsThisWeek / targetWorkouts) * 100, 100);
};
