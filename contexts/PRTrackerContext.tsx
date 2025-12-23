import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { PersonalRecord, PREntry, PRStats } from '@/types/pr';
import { useAuth } from './AuthContext';
import { useSubscription } from './SubscriptionContext';
import { useUser } from './UserContext';
import { convertWeight } from '@/utils/unitConversion';

const PR_TRACKER_KEY_PREFIX = '@fitness_pr_tracker_';

export const [PRTrackerProvider, usePRTracker] = createContextHook(() => {
  const { user } = useAuth();
  const { profile } = useUser();
  const { isPro, filterHistoryBySubscription } = useSubscription();
  const [prRecords, setPRRecords] = useState<PREntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const previousUnitRef = useRef(profile?.unitPreference);

  const getUserStorageKey = useCallback((): string => {
    if (!user) return `${PR_TRACKER_KEY_PREFIX}guest`;
    return `${PR_TRACKER_KEY_PREFIX}${user.id}`;
  }, [user]);

  const loadPRRecords = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    try {
      const storageKey = getUserStorageKey();
      const data = await AsyncStorage.getItem(storageKey);
      
      if (data) {
        const parsed = JSON.parse(data);
        setPRRecords(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      console.error('Error loading PR records:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, getUserStorageKey]);

  const savePRRecords = useCallback(async (records: PREntry[]) => {
    if (!user) return;

    try {
      const storageKey = getUserStorageKey();
      await AsyncStorage.setItem(storageKey, JSON.stringify(records));
      setPRRecords(records);
    } catch (error) {
      console.error('Error saving PR records:', error);
    }
  }, [user, getUserStorageKey]);

  useEffect(() => {
    loadPRRecords();
  }, [loadPRRecords]);

  useEffect(() => {
    if (!profile || !user) return;

    const convertPRsIfNeeded = async () => {
      if (prRecords.length === 0) return;
      if (previousUnitRef.current === profile.unitPreference) return;

      const oldUnit = previousUnitRef.current || 'metric';
      const newUnit = profile.unitPreference;

      console.log('🔄 Converting PR records from', oldUnit, 'to', newUnit);

      const convertedRecords = prRecords.map(entry => ({
        ...entry,
        currentPR: {
          ...entry.currentPR,
          weight: convertWeight(entry.currentPR.weight, oldUnit, newUnit),
        },
        history: entry.history.map(pr => ({
          ...pr,
          weight: convertWeight(pr.weight, oldUnit, newUnit),
        })),
      }));

      await savePRRecords(convertedRecords);
      previousUnitRef.current = newUnit;
      console.log('✅ PR records converted successfully');
    };

    convertPRsIfNeeded();
  }, [profile?.unitPreference, prRecords.length, user, savePRRecords]);

  const addPR = useCallback(async (pr: Omit<PersonalRecord, 'id' | 'date'>) => {
    if (!user) return;

    const newPR: PersonalRecord = {
      ...pr,
      id: `pr_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      date: new Date().toISOString(),
    };

    const existingEntryIndex = prRecords.findIndex(
      (entry) => entry.exerciseName.toLowerCase() === pr.exerciseName.toLowerCase()
    );

    let updatedRecords: PREntry[];

    if (existingEntryIndex !== -1) {
      const existingEntry = prRecords[existingEntryIndex];
      const isNewPR = 
        newPR.weight > existingEntry.currentPR.weight ||
        (newPR.weight === existingEntry.currentPR.weight && newPR.reps > existingEntry.currentPR.reps);

      updatedRecords = [...prRecords];
      updatedRecords[existingEntryIndex] = {
        exerciseName: pr.exerciseName,
        currentPR: isNewPR ? newPR : existingEntry.currentPR,
        history: [...existingEntry.history, newPR].sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        ),
      };
    } else {
      updatedRecords = [
        ...prRecords,
        {
          exerciseName: pr.exerciseName,
          currentPR: newPR,
          history: [newPR],
        },
      ];
    }

    await savePRRecords(updatedRecords);
  }, [user, prRecords, savePRRecords]);

  const getPRForExercise = useCallback((exerciseName: string): PREntry | null => {
    return prRecords.find(
      (entry) => entry.exerciseName.toLowerCase() === exerciseName.toLowerCase()
    ) || null;
  }, [prRecords]);

  const deletePR = useCallback(async (exerciseName: string, prId: string) => {
    if (!user) return;

    const entryIndex = prRecords.findIndex(
      (entry) => entry.exerciseName.toLowerCase() === exerciseName.toLowerCase()
    );

    if (entryIndex === -1) return;

    const entry = prRecords[entryIndex];
    const updatedHistory = entry.history.filter((pr) => pr.id !== prId);

    let updatedRecords: PREntry[];

    if (updatedHistory.length === 0) {
      updatedRecords = prRecords.filter((_, index) => index !== entryIndex);
    } else {
      const newCurrentPR = updatedHistory.reduce((best, current) => {
        if (current.weight > best.weight) return current;
        if (current.weight === best.weight && current.reps > best.reps) return current;
        return best;
      }, updatedHistory[0]);

      updatedRecords = [...prRecords];
      updatedRecords[entryIndex] = {
        exerciseName: entry.exerciseName,
        currentPR: newCurrentPR,
        history: updatedHistory,
      };
    }

    await savePRRecords(updatedRecords);
  }, [user, prRecords, savePRRecords]);

  const prStats: PRStats = useMemo(() => {
    const allPRs = prRecords.flatMap((entry) => entry.history);
    
    const filteredPRs = isPro 
      ? allPRs 
      : filterHistoryBySubscription(allPRs);

    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const thisMonthPRs = filteredPRs.filter(
      (pr) => new Date(pr.date) >= thisMonthStart
    );

    const bestLift = filteredPRs.length > 0
      ? filteredPRs.reduce((best, current) => {
          if (current.weight > best.weight) return current;
          if (current.weight === best.weight && current.reps > best.reps) return current;
          return best;
        }, filteredPRs[0])
      : null;

    const recentPRs = [...filteredPRs]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);

    return {
      totalPRs: filteredPRs.length,
      thisMonthPRs: thisMonthPRs.length,
      bestLift,
      recentPRs,
    };
  }, [prRecords, isPro, filterHistoryBySubscription]);

  const getFilteredPRRecords = useCallback((): PREntry[] => {
    if (isPro) return prRecords;

    return prRecords.map((entry) => ({
      ...entry,
      history: filterHistoryBySubscription(entry.history),
    }));
  }, [prRecords, isPro, filterHistoryBySubscription]);

  return useMemo(() => ({
    prRecords: getFilteredPRRecords(),
    allPRRecords: prRecords,
    prStats,
    isLoading,
    addPR,
    getPRForExercise,
    deletePR,
    loadPRRecords,
  }), [
    getFilteredPRRecords,
    prRecords,
    prStats,
    isLoading,
    addPR,
    getPRForExercise,
    deletePR,
    loadPRRecords,
  ]);
});
