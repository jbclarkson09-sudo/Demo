import createContextHook from '@nkzw/create-context-hook';
import { useState, useCallback, useMemo, useEffect } from 'react';
import { Platform } from 'react-native';

export interface HealthData {
  steps: number;
  heartRate: number;
  activeCalories: number;
  distance: number;
  lastSynced: string;
}

export const [HealthSyncProvider, useHealthSync] = createContextHook(() => {
  const [healthData, setHealthData] = useState<HealthData>({
    steps: 0,
    heartRate: 0,
    activeCalories: 0,
    distance: 0,
    lastSynced: new Date().toISOString(),
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [isHealthSyncEnabled, setIsHealthSyncEnabled] = useState(false);

  useEffect(() => {
    if (isHealthSyncEnabled && Platform.OS !== 'web') {
      const interval = setInterval(() => {
        syncHealthData();
      }, 60000);

      syncHealthData();

      return () => clearInterval(interval);
    }
  }, [isHealthSyncEnabled]);

  const syncHealthData = useCallback(async () => {
    if (Platform.OS === 'web') {
      console.log('Health sync not available on web');
      return;
    }

    if (!isHealthSyncEnabled) {
      console.log('Health sync is disabled');
      return;
    }

    setIsSyncing(true);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const currentHour = new Date().getHours();
    const timeProgress = currentHour / 24;
    
    const baseSteps = 3000 + Math.floor(Math.random() * 2000);
    const steps = Math.floor(baseSteps * timeProgress);
    const activeCalories = Math.floor(steps * 0.04);
    
    const simulatedData: HealthData = {
      steps,
      heartRate: Math.floor(Math.random() * 25) + 65,
      activeCalories,
      distance: Math.floor(steps * 0.75),
      lastSynced: new Date().toISOString(),
    };

    setHealthData(simulatedData);
    setIsSyncing(false);
    
    console.log('Health data synced:', simulatedData);
  }, [isHealthSyncEnabled]);

  const enableHealthSync = useCallback((enabled: boolean) => {
    setIsHealthSyncEnabled(enabled);
    if (enabled && Platform.OS !== 'web') {
      syncHealthData();
    }
  }, [syncHealthData]);

  return useMemo(() => ({
    healthData,
    isSyncing,
    isHealthSyncEnabled,
    syncHealthData,
    enableHealthSync,
  }), [healthData, isSyncing, isHealthSyncEnabled, syncHealthData, enableHealthSync]);
});
