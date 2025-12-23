import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { WeightEntry, WeightGoal } from '@/types/weightEntry';
import { useAuth } from './AuthContext';
import { useUser } from './UserContext';
import { Goal } from '@/types/user';
import { convertWeight } from '@/utils/unitConversion';

const WEIGHT_HISTORY_KEY_PREFIX = '@fitness_weight_history_';
const STARTING_WEIGHT_KEY_PREFIX = '@fitness_starting_weight_';
const GOAL_ACHIEVED_KEY_PREFIX = '@fitness_goal_achieved_';

export const [WeightTrackerProvider, useWeightTracker] = createContextHook(() => {
  const { user } = useAuth();
  const { profile, updateProfile } = useUser();
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>([]);
  const [startingWeight, setStartingWeight] = useState<number | null>(null);
  const [hasAchievedGoal, setHasAchievedGoal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const getUserStorageKey = useCallback((keyPrefix: string): string => {
    if (!user) return `${keyPrefix}guest`;
    return `${keyPrefix}${user.id}`;
  }, [user]);

  const getGoalType = useCallback((): 'lose' | 'gain' | 'maintain' | 'recomposition' => {
    if (!profile?.goals || profile.goals.length === 0) return 'maintain';
    
    const primaryGoals: Goal[] = ['lose', 'gain', 'maintain', 'recomposition'];
    const primaryGoal = profile.goals.find(g => primaryGoals.includes(g));
    
    if (primaryGoal === 'lose' || primaryGoal === 'gain' || primaryGoal === 'maintain' || primaryGoal === 'recomposition') {
      return primaryGoal;
    }
    
    return 'maintain';
  }, [profile?.goals]);

  const loadWeightData = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    try {
      console.log('📊 Loading weight tracking data for:', user.id);
      const [historyData, startingData, achievedData] = await Promise.all([
        AsyncStorage.getItem(getUserStorageKey(WEIGHT_HISTORY_KEY_PREFIX)),
        AsyncStorage.getItem(getUserStorageKey(STARTING_WEIGHT_KEY_PREFIX)),
        AsyncStorage.getItem(getUserStorageKey(GOAL_ACHIEVED_KEY_PREFIX)),
      ]);

      if (historyData) {
        const parsed = JSON.parse(historyData);
        setWeightHistory(parsed);
      }

      if (startingData) {
        const parsed = JSON.parse(startingData);
        setStartingWeight(parsed);
      } else if (profile?.weight) {
        const initialWeight = profile.weight;
        setStartingWeight(initialWeight);
        await AsyncStorage.setItem(getUserStorageKey(STARTING_WEIGHT_KEY_PREFIX), JSON.stringify(initialWeight));
        console.log('✅ Set starting weight from profile:', initialWeight);
      }

      if (achievedData) {
        setHasAchievedGoal(JSON.parse(achievedData));
      }

      console.log('✅ Weight tracking data loaded');
    } catch (error) {
      console.error('❌ Error loading weight data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, profile?.weight, getUserStorageKey]);

  useEffect(() => {
    if (user) {
      loadWeightData();
    } else {
      setWeightHistory([]);
      setStartingWeight(null);
      setHasAchievedGoal(false);
      setIsLoading(false);
    }
  }, [user?.id, loadWeightData]);

  const previousUnitRef = useState(profile?.unitPreference)[0];

  useEffect(() => {
    if (!profile || !user) return;

    const convertHistoryIfNeeded = async () => {
      if (weightHistory.length === 0) return;

      const hasEntriesWithUnit = weightHistory.some(e => e.unit !== undefined);
      if (!hasEntriesWithUnit) {
        const updatedHistory = weightHistory.map(entry => ({
          ...entry,
          unit: profile.unitPreference,
        }));
        await AsyncStorage.setItem(
          getUserStorageKey(WEIGHT_HISTORY_KEY_PREFIX),
          JSON.stringify(updatedHistory)
        );
        setWeightHistory(updatedHistory);
        return;
      }

      const firstEntry = weightHistory[0];
      const storedUnit = firstEntry.unit || profile.unitPreference;
      
      if (storedUnit !== profile.unitPreference && previousUnitRef !== profile.unitPreference) {
        console.log('🔄 Converting weight history from', storedUnit, 'to', profile.unitPreference);
        
        const convertedHistory = weightHistory.map(entry => ({
          ...entry,
          weight: convertWeight(entry.weight, storedUnit, profile.unitPreference),
          unit: profile.unitPreference,
        }));

        await AsyncStorage.setItem(
          getUserStorageKey(WEIGHT_HISTORY_KEY_PREFIX),
          JSON.stringify(convertedHistory)
        );
        setWeightHistory(convertedHistory);

        if (startingWeight) {
          const convertedStarting = convertWeight(startingWeight, storedUnit, profile.unitPreference);
          await AsyncStorage.setItem(
            getUserStorageKey(STARTING_WEIGHT_KEY_PREFIX),
            JSON.stringify(convertedStarting)
          );
          setStartingWeight(convertedStarting);
        }

        console.log('✅ Weight history converted successfully');
      }
    };

    convertHistoryIfNeeded();
  }, [profile?.unitPreference, user, weightHistory, startingWeight, getUserStorageKey, previousUnitRef]);

  const addWeightEntry = useCallback(async (weight: number, note?: string) => {
    if (!user || !profile) return;

    const newEntry: WeightEntry = {
      id: `weight_${Date.now()}`,
      weight,
      timestamp: new Date().toISOString(),
      note,
      unit: profile.unitPreference,
    };

    const updatedHistory = [...weightHistory, newEntry].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    try {
      await AsyncStorage.setItem(
        getUserStorageKey(WEIGHT_HISTORY_KEY_PREFIX),
        JSON.stringify(updatedHistory)
      );
      setWeightHistory(updatedHistory);

      await updateProfile({ weight });

      console.log('✅ Weight entry added:', weight);
    } catch (error) {
      console.error('❌ Error adding weight entry:', error);
    }
  }, [user, profile, weightHistory, updateProfile, getUserStorageKey]);

  const updateStartingWeight = useCallback(async (weight: number) => {
    if (!user) return;

    try {
      await AsyncStorage.setItem(
        getUserStorageKey(STARTING_WEIGHT_KEY_PREFIX),
        JSON.stringify(weight)
      );
      setStartingWeight(weight);

      const adjustedEntry: WeightEntry = {
        id: `adjusted_${Date.now()}`,
        weight,
        timestamp: profile?.createdAt || new Date().toISOString(),
        isStartingWeight: true,
        isAdjusted: true,
        note: 'Adjusted starting weight',
        unit: profile?.unitPreference,
      };

      const existingHistory = weightHistory.filter(e => !e.isStartingWeight);
      const updatedHistory = [adjustedEntry, ...existingHistory].sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );

      await AsyncStorage.setItem(
        getUserStorageKey(WEIGHT_HISTORY_KEY_PREFIX),
        JSON.stringify(updatedHistory)
      );
      setWeightHistory(updatedHistory);

      console.log('✅ Starting weight updated to:', weight);
    } catch (error) {
      console.error('❌ Error updating starting weight:', error);
    }
  }, [user, profile, weightHistory, getUserStorageKey]);

  const deleteWeightEntry = useCallback(async (entryId: string) => {
    if (!user) return;

    const updatedHistory = weightHistory.filter(e => e.id !== entryId);

    try {
      await AsyncStorage.setItem(
        getUserStorageKey(WEIGHT_HISTORY_KEY_PREFIX),
        JSON.stringify(updatedHistory)
      );
      setWeightHistory(updatedHistory);
      console.log('✅ Weight entry deleted');
    } catch (error) {
      console.error('❌ Error deleting weight entry:', error);
    }
  }, [user, weightHistory, getUserStorageKey]);

  const markGoalAchieved = useCallback(async () => {
    if (!user) return;

    try {
      await AsyncStorage.setItem(
        getUserStorageKey(GOAL_ACHIEVED_KEY_PREFIX),
        JSON.stringify(true)
      );
      setHasAchievedGoal(true);
      console.log('🎉 Goal marked as achieved!');
    } catch (error) {
      console.error('❌ Error marking goal as achieved:', error);
    }
  }, [user, getUserStorageKey]);

  const resetGoalAchievement = useCallback(async () => {
    if (!user) return;

    try {
      await AsyncStorage.setItem(
        getUserStorageKey(GOAL_ACHIEVED_KEY_PREFIX),
        JSON.stringify(false)
      );
      setHasAchievedGoal(false);
      console.log('🔄 Goal achievement reset');
    } catch (error) {
      console.error('❌ Error resetting goal achievement:', error);
    }
  }, [user, getUserStorageKey]);

  const weightGoal = useMemo((): WeightGoal | null => {
    if (!profile || !startingWeight) return null;

    return {
      targetWeight: profile.targetWeight || profile.weight,
      startWeight: startingWeight,
      currentWeight: profile.weight,
      goalType: getGoalType(),
    };
  }, [profile, startingWeight, getGoalType]);

  const progressPercentage = useMemo((): number => {
    if (!weightGoal) return 0;

    const { startWeight, currentWeight, targetWeight, goalType } = weightGoal;

    if (goalType === 'maintain') return 100;

    const totalChange = Math.abs(targetWeight - startWeight);
    if (totalChange === 0) return 100;

    const currentChange = Math.abs(currentWeight - startWeight);
    const percentage = Math.min((currentChange / totalChange) * 100, 100);

    return Math.round(percentage);
  }, [weightGoal]);

  const isGoalReached = useMemo((): boolean => {
    if (!weightGoal) return false;

    const { currentWeight, targetWeight, goalType } = weightGoal;

    if (goalType === 'lose') {
      return currentWeight <= targetWeight;
    } else if (goalType === 'gain') {
      return currentWeight >= targetWeight;
    } else if (goalType === 'maintain') {
      const tolerance = 2;
      return Math.abs(currentWeight - targetWeight) <= tolerance;
    }

    return false;
  }, [weightGoal]);

  useEffect(() => {
    if (isGoalReached && !hasAchievedGoal) {
      markGoalAchieved();
    }
  }, [isGoalReached, hasAchievedGoal, markGoalAchieved]);

  return useMemo(() => ({
    weightHistory,
    startingWeight,
    weightGoal,
    progressPercentage,
    isGoalReached,
    hasAchievedGoal,
    isLoading,
    addWeightEntry,
    updateStartingWeight,
    deleteWeightEntry,
    markGoalAchieved,
    resetGoalAchievement,
    loadWeightData,
  }), [
    weightHistory,
    startingWeight,
    weightGoal,
    progressPercentage,
    isGoalReached,
    hasAchievedGoal,
    isLoading,
    addWeightEntry,
    updateStartingWeight,
    deleteWeightEntry,
    markGoalAchieved,
    resetGoalAchievement,
    loadWeightData,
  ]);
});
