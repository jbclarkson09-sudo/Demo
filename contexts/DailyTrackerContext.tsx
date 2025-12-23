import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { DailyLog, Meal, WorkoutDay } from '@/types/user';
import { useAuth } from './AuthContext';

const DAILY_TRACKER_KEY_PREFIX = '@fitness_daily_tracker_';
const WORKOUT_LOGS_KEY_PREFIX = '@fitness_workout_logs_';

export interface WorkoutLog {
  id: string;
  date: string;
  workout: WorkoutDay;
  completedExercises: string[];
  notes?: string;
  duration?: number;
}

export interface DayEntry {
  date: string;
  meals: {
    breakfast: Meal[];
    lunch: Meal[];
    dinner: Meal[];
    snacks: Meal[];
  };
  workouts: WorkoutLog[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
  caloriesBurned: number;
  caloriesBurnedManualOverride?: boolean;
}

export const [DailyTrackerProvider, useDailyTracker] = createContextHook(() => {
  const { user } = useAuth();
  const [entries, setEntries] = useState<Record<string, DayEntry>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [lastCheckDate, setLastCheckDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const getUserStorageKey = useCallback((key: string): string => {
    if (!user) return `${key}guest`;
    return `${key}${user.id}`;
  }, [user]);

  const sanitizeMeal = useCallback((meal: any, index: number): Meal | null => {
    if (!meal || typeof meal !== 'object') {
      console.warn('⚠️ Invalid meal object at index', index, '- skipping');
      return null;
    }
    
    return {
      id: meal.id || `meal_${Date.now()}_${index}`,
      name: meal.name || 'Unknown Meal',
      calories: typeof meal.calories === 'number' ? meal.calories : 0,
      protein: typeof meal.protein === 'number' ? meal.protein : 0,
      carbs: typeof meal.carbs === 'number' ? meal.carbs : 0,
      fats: typeof meal.fats === 'number' ? meal.fats : 0,
      time: meal.time || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
  }, []);

  const sanitizeDayEntry = useCallback((entry: any): DayEntry | null => {
    if (!entry || typeof entry !== 'object') return null;
    
    const meals = {
      breakfast: Array.isArray(entry.meals?.breakfast) 
        ? entry.meals.breakfast.map((m: any, i: number) => sanitizeMeal(m, i)).filter((m: Meal | null): m is Meal => m !== null)
        : [],
      lunch: Array.isArray(entry.meals?.lunch)
        ? entry.meals.lunch.map((m: any, i: number) => sanitizeMeal(m, i)).filter((m: Meal | null): m is Meal => m !== null)
        : [],
      dinner: Array.isArray(entry.meals?.dinner)
        ? entry.meals.dinner.map((m: any, i: number) => sanitizeMeal(m, i)).filter((m: Meal | null): m is Meal => m !== null)
        : [],
      snacks: Array.isArray(entry.meals?.snacks)
        ? entry.meals.snacks.map((m: any, i: number) => sanitizeMeal(m, i)).filter((m: Meal | null): m is Meal => m !== null)
        : [],
    };
    
    const allMeals = [...meals.breakfast, ...meals.lunch, ...meals.dinner, ...meals.snacks];
    
    return {
      date: entry.date || new Date().toISOString().split('T')[0],
      meals,
      workouts: Array.isArray(entry.workouts) ? entry.workouts : [],
      totalCalories: allMeals.reduce((sum, m) => sum + (m?.calories || 0), 0),
      totalProtein: allMeals.reduce((sum, m) => sum + (m?.protein || 0), 0),
      totalCarbs: allMeals.reduce((sum, m) => sum + (m?.carbs || 0), 0),
      totalFats: allMeals.reduce((sum, m) => sum + (m?.fats || 0), 0),
      caloriesBurned: typeof entry.caloriesBurned === 'number' ? entry.caloriesBurned : 0,
      caloriesBurnedManualOverride: entry.caloriesBurnedManualOverride,
    };
  }, [sanitizeMeal]);

  const loadEntries = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    try {
      const storageKey = getUserStorageKey(DAILY_TRACKER_KEY_PREFIX);
      const data = await AsyncStorage.getItem(storageKey);
      
      if (data) {
        const parsed = JSON.parse(data);
        const sanitizedEntries: Record<string, DayEntry> = {};
        let needsResave = false;
        
        if (parsed && typeof parsed === 'object') {
          for (const [date, entry] of Object.entries(parsed)) {
            const sanitized = sanitizeDayEntry(entry);
            if (sanitized) {
              sanitizedEntries[date] = sanitized;
              if (JSON.stringify(sanitized) !== JSON.stringify(entry)) {
                needsResave = true;
                console.log('🔧 Sanitized entry for', date);
              }
            } else {
              console.warn('⚠️ Skipped invalid entry for date:', date);
              needsResave = true;
            }
          }
        }
        
        setEntries(sanitizedEntries);
        console.log('✅ Daily tracker entries loaded:', Object.keys(sanitizedEntries).length);
        
        if (needsResave) {
          console.log('💾 Saving sanitized entries back to storage');
          await AsyncStorage.setItem(storageKey, JSON.stringify(sanitizedEntries));
        }
      } else {
        setEntries({});
      }
    } catch (error) {
      console.error('❌ Error loading daily tracker entries:', error);
      setEntries({});
    } finally {
      setIsLoading(false);
    }
  }, [user, getUserStorageKey, sanitizeDayEntry]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  useEffect(() => {
    const checkMidnightReset = () => {
      const currentDate = new Date().toISOString().split('T')[0];
      if (currentDate !== lastCheckDate) {
        console.log('📅 Date changed from', lastCheckDate, 'to', currentDate);
        console.log('🔄 Resetting to new day');
        setLastCheckDate(currentDate);
        setSelectedDate(currentDate);
      }
    };

    checkMidnightReset();
    const midnightCheckInterval = setInterval(checkMidnightReset, 60000);

    return () => clearInterval(midnightCheckInterval);
  }, [lastCheckDate]);

  const saveEntries = useCallback(async (updatedEntries: Record<string, DayEntry>) => {
    if (!user) return;

    try {
      const storageKey = getUserStorageKey(DAILY_TRACKER_KEY_PREFIX);
      await AsyncStorage.setItem(storageKey, JSON.stringify(updatedEntries));
      setEntries(updatedEntries);
    } catch (error) {
      console.error('Error saving daily tracker entries:', error);
    }
  }, [user, getUserStorageKey]);

  const getEntry = useCallback((date: string): DayEntry => {
    const existing = entries[date];
    if (existing) return existing;

    return {
      date,
      meals: {
        breakfast: [],
        lunch: [],
        dinner: [],
        snacks: [],
      },
      workouts: [],
      totalCalories: 0,
      totalProtein: 0,
      totalCarbs: 0,
      totalFats: 0,
      caloriesBurned: 0,
    };
  }, [entries]);

  const addMeal = useCallback(async (date: string, mealType: 'breakfast' | 'lunch' | 'dinner' | 'snacks', meal: Meal) => {
    const entry = getEntry(date);
    const updatedMeals = { ...entry.meals };
    updatedMeals[mealType] = [...updatedMeals[mealType], meal];

    const allMeals = [
      ...updatedMeals.breakfast,
      ...updatedMeals.lunch,
      ...updatedMeals.dinner,
      ...updatedMeals.snacks,
    ];

    const updatedEntry: DayEntry = {
      ...entry,
      meals: updatedMeals,
      totalCalories: allMeals.reduce((sum, m) => sum + m.calories, 0),
      totalProtein: allMeals.reduce((sum, m) => sum + m.protein, 0),
      totalCarbs: allMeals.reduce((sum, m) => sum + m.carbs, 0),
      totalFats: allMeals.reduce((sum, m) => sum + m.fats, 0),
    };

    const updatedEntries = { ...entries, [date]: updatedEntry };
    await saveEntries(updatedEntries);
  }, [entries, getEntry, saveEntries]);

  const deleteMeal = useCallback(async (date: string, mealType: 'breakfast' | 'lunch' | 'dinner' | 'snacks', mealId: string) => {
    if (!mealId || typeof mealId !== 'string') {
      console.error('❌ Invalid meal ID provided:', mealId);
      return { success: false, error: 'Invalid meal ID' };
    }
    
    if (!date || typeof date !== 'string') {
      console.error('❌ Invalid date provided:', date);
      return { success: false, error: 'Invalid date' };
    }
    
    if (!['breakfast', 'lunch', 'dinner', 'snacks'].includes(mealType)) {
      console.error('❌ Invalid meal type:', mealType);
      return { success: false, error: 'Invalid meal type' };
    }

    try {
      console.log('🗑️ Deleting meal:', mealId, 'from', mealType, 'on', date);
      
      const entry = getEntry(date);
      
      if (!entry || !entry.meals || !Array.isArray(entry.meals[mealType])) {
        console.error('❌ Invalid entry structure for', date);
        return { success: false, error: 'Invalid entry structure' };
      }
      
      const originalMeals = [...entry.meals[mealType]];
      const updatedMeals = { ...entry.meals };
      
      updatedMeals[mealType] = Array.isArray(updatedMeals[mealType])
        ? updatedMeals[mealType].filter(m => m?.id && m.id !== mealId)
        : [];
      
      if (originalMeals.length === updatedMeals[mealType].length) {
        console.warn('⚠️ Meal not found in category:', mealId);
      }

      const allMeals = [
        ...(Array.isArray(updatedMeals.breakfast) ? updatedMeals.breakfast : []),
        ...(Array.isArray(updatedMeals.lunch) ? updatedMeals.lunch : []),
        ...(Array.isArray(updatedMeals.dinner) ? updatedMeals.dinner : []),
        ...(Array.isArray(updatedMeals.snacks) ? updatedMeals.snacks : []),
      ].filter(m => m && typeof m === 'object' && m.id);

      const updatedEntry: DayEntry = {
        ...entry,
        meals: updatedMeals,
        totalCalories: allMeals.reduce((sum, m) => sum + (m?.calories || 0), 0),
        totalProtein: allMeals.reduce((sum, m) => sum + (m?.protein || 0), 0),
        totalCarbs: allMeals.reduce((sum, m) => sum + (m?.carbs || 0), 0),
        totalFats: allMeals.reduce((sum, m) => sum + (m?.fats || 0), 0),
      };

      const updatedEntries = { ...entries, [date]: updatedEntry };
      
      try {
        await saveEntries(updatedEntries);
        console.log('✅ Deleted meal successfully');
        return { success: true };
      } catch (saveError) {
        console.error('❌ Failed to save after deletion, attempting rollback:', saveError);
        
        try {
          const storageKey = getUserStorageKey(DAILY_TRACKER_KEY_PREFIX);
          const storedData = await AsyncStorage.getItem(storageKey);
          if (storedData) {
            const restoredEntries = JSON.parse(storedData);
            setEntries(restoredEntries);
            console.log('🔄 Rollback successful');
          }
        } catch (rollbackError) {
          console.error('❌ Rollback failed:', rollbackError);
        }
        
        return { 
          success: false, 
          error: saveError instanceof Error ? saveError.message : 'Failed to save changes' 
        };
      }
    } catch (error) {
      console.error('❌ Error deleting meal:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }, [entries, getEntry, saveEntries, getUserStorageKey]);

  const addWorkout = useCallback(async (date: string, workout: WorkoutLog) => {
    const entry = getEntry(date);
    const updatedWorkouts = [...entry.workouts, workout];

    const updatedEntry: DayEntry = {
      ...entry,
      workouts: updatedWorkouts,
    };

    const updatedEntries = { ...entries, [date]: updatedEntry };
    await saveEntries(updatedEntries);
  }, [entries, getEntry, saveEntries]);

  const updateCaloriesBurned = useCallback(async (date: string, calories: number, isManual = false) => {
    const entry = getEntry(date);
    
    if (entry.caloriesBurnedManualOverride && !isManual) {
      console.log('⚠️ Skipping auto-sync: Manual override is active for', date);
      return;
    }
    
    const updatedEntry: DayEntry = {
      ...entry,
      caloriesBurned: calories,
      caloriesBurnedManualOverride: isManual ? true : entry.caloriesBurnedManualOverride,
    };

    const updatedEntries = { ...entries, [date]: updatedEntry };
    await saveEntries(updatedEntries);
    
    if (isManual) {
      console.log('✅ Manual override set for', date, '- Value:', calories);
    }
  }, [entries, getEntry, saveEntries]);

  const clearAllEntries = useCallback(async () => {
    if (!user) return;

    try {
      const storageKey = getUserStorageKey(DAILY_TRACKER_KEY_PREFIX);
      await AsyncStorage.removeItem(storageKey);
      setEntries({});
      console.log('Daily tracker entries cleared');
    } catch (error) {
      console.error('Error clearing daily tracker entries:', error);
    }
  }, [user, getUserStorageKey]);

  const currentEntry = useMemo(() => getEntry(selectedDate), [selectedDate, getEntry]);

  const getAllDates = useMemo(() => {
    return Object.keys(entries).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  }, [entries]);

  const clearManualOverride = useCallback(async (date: string) => {
    const entry = getEntry(date);
    const updatedEntry: DayEntry = {
      ...entry,
      caloriesBurnedManualOverride: false,
    };

    const updatedEntries = { ...entries, [date]: updatedEntry };
    await saveEntries(updatedEntries);
    console.log('🔄 Manual override cleared for', date);
  }, [entries, getEntry, saveEntries]);

  return useMemo(() => ({
    entries,
    currentEntry,
    selectedDate,
    isLoading,
    allDates: getAllDates,
    setSelectedDate,
    getEntry,
    addMeal,
    deleteMeal,
    addWorkout,
    updateCaloriesBurned,
    clearManualOverride,
    clearAllEntries,
    loadEntries,
  }), [
    entries,
    currentEntry,
    selectedDate,
    isLoading,
    getAllDates,
    getEntry,
    addMeal,
    deleteMeal,
    addWorkout,
    updateCaloriesBurned,
    clearManualOverride,
    clearAllEntries,
    loadEntries,
  ]);
});
