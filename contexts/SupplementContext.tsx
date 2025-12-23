import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { Supplement, SupplementLog, SupplementStats } from '@/types/supplement';
import { useAuth } from './AuthContext';

const SUPPLEMENT_KEY_PREFIX = '@fitness_supplements_';
const SUPPLEMENT_LOG_KEY_PREFIX = '@fitness_supplement_logs_';

export const [SupplementProvider, useSupplements] = createContextHook(() => {
  const { user } = useAuth();
  const [supplements, setSupplements] = useState<Supplement[]>([]);
  const [logs, setLogs] = useState<SupplementLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const getUserStorageKey = useCallback((type: 'supplement' | 'log'): string => {
    const prefix = type === 'supplement' ? SUPPLEMENT_KEY_PREFIX : SUPPLEMENT_LOG_KEY_PREFIX;
    if (!user) return `${prefix}guest`;
    return `${prefix}${user.id}`;
  }, [user]);

  const loadData = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    try {
      const [supplementData, logData] = await Promise.all([
        AsyncStorage.getItem(getUserStorageKey('supplement')),
        AsyncStorage.getItem(getUserStorageKey('log')),
      ]);
      
      if (supplementData) {
        const parsed = JSON.parse(supplementData);
        setSupplements(Array.isArray(parsed) ? parsed : []);
      }

      if (logData) {
        const parsed = JSON.parse(logData);
        setLogs(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      console.error('Error loading supplement data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, getUserStorageKey]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveSupplements = useCallback(async (newSupplements: Supplement[]) => {
    if (!user) return;

    try {
      await AsyncStorage.setItem(getUserStorageKey('supplement'), JSON.stringify(newSupplements));
      setSupplements(newSupplements);
    } catch (error) {
      console.error('Error saving supplements:', error);
    }
  }, [user, getUserStorageKey]);

  const saveLogs = useCallback(async (newLogs: SupplementLog[]) => {
    if (!user) return;

    try {
      await AsyncStorage.setItem(getUserStorageKey('log'), JSON.stringify(newLogs));
      setLogs(newLogs);
    } catch (error) {
      console.error('Error saving supplement logs:', error);
    }
  }, [user, getUserStorageKey]);

  const addSupplement = useCallback(async (supplement: Omit<Supplement, 'id'>) => {
    if (!user) return;

    const newSupplement: Supplement = {
      ...supplement,
      id: `supp_${Date.now()}_${Math.random().toString(36).substring(7)}`,
    };

    await saveSupplements([...supplements, newSupplement]);
  }, [user, supplements, saveSupplements]);

  const deleteSupplement = useCallback(async (supplementId: string) => {
    if (!user) return;

    const updatedSupplements = supplements.filter(s => s.id !== supplementId);
    const updatedLogs = logs.filter(l => l.supplementId !== supplementId);

    await Promise.all([
      saveSupplements(updatedSupplements),
      saveLogs(updatedLogs),
    ]);
  }, [user, supplements, logs, saveSupplements, saveLogs]);

  const logSupplement = useCallback(async (supplementId: string, taken: boolean) => {
    if (!user) return;

    const now = new Date();
    const newLog: SupplementLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      supplementId,
      date: now.toISOString().split('T')[0],
      time: now.toISOString(),
      taken,
    };

    await saveLogs([newLog, ...logs]);
  }, [user, logs, saveLogs]);

  const stats: SupplementStats = useMemo(() => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const todayLogs = logs.filter(l => l.date === today && l.taken);
    const weekLogs = logs.filter(l => new Date(l.date) >= weekAgo && l.taken);

    const todayCompliance = supplements.length > 0 
      ? (todayLogs.length / supplements.length) * 100 
      : 0;

    const weekCompliance = supplements.length > 0
      ? (weekLogs.length / (supplements.length * 7)) * 100
      : 0;

    let streak = 0;
    const sortedLogs = [...logs]
      .filter(l => l.taken)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    for (let i = 0; i < sortedLogs.length; i++) {
      const logDate = new Date(sortedLogs[i].date);
      const expectedDate = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      
      if (logDate.toDateString() === expectedDate.toDateString()) {
        streak++;
      } else {
        break;
      }
    }

    return {
      totalSupplements: supplements.length,
      todayCompliance: Math.round(todayCompliance),
      weeklyCompliance: Math.round(weekCompliance),
      streak,
    };
  }, [supplements, logs]);

  const getTodaySchedule = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayLogs = logs.filter(l => l.date === today);

    return supplements.map(supplement => ({
      supplement,
      completed: todayLogs.some(l => l.supplementId === supplement.id && l.taken),
      log: todayLogs.find(l => l.supplementId === supplement.id),
    }));
  }, [supplements, logs]);

  return useMemo(() => ({
    supplements,
    logs,
    stats,
    isLoading,
    addSupplement,
    deleteSupplement,
    logSupplement,
    getTodaySchedule,
    loadData,
  }), [
    supplements,
    logs,
    stats,
    isLoading,
    addSupplement,
    deleteSupplement,
    logSupplement,
    getTodaySchedule,
    loadData,
  ]);
});
