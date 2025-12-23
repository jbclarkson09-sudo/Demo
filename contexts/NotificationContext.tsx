import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { Alert, Platform } from 'react-native';

const NOTIFICATIONS_KEY = '@fitness_notifications';

export interface NotificationSettings {
  enabled: boolean;
  dailyReminder: boolean;
  reminderTime: string;
  progressUpdates: boolean;
  workoutReminders: boolean;
}

export const [NotificationProvider, useNotifications] = createContextHook(() => {
  const [settings, setSettings] = useState<NotificationSettings>({
    enabled: false,
    dailyReminder: true,
    reminderTime: '09:00',
    progressUpdates: true,
    workoutReminders: true,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
      if (data && typeof data === 'string' && data.trim().length > 0) {
        if (!data.startsWith('{')) {
          console.error('Invalid notification settings format, clearing...');
          await AsyncStorage.removeItem(NOTIFICATIONS_KEY);
        } else {
          try {
            const parsed = JSON.parse(data);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
              setSettings(parsed);
            }
          } catch (parseError) {
            console.error('Error parsing notification settings:', parseError, 'Data:', data?.substring(0, 100));
            await AsyncStorage.removeItem(NOTIFICATIONS_KEY);
          }
        }
      }
    } catch (error) {
      console.error('Error loading notification settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateSettings = useCallback(async (updates: Partial<NotificationSettings>) => {
    const newSettings = { ...settings, ...updates };
    try {
      await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(newSettings));
      setSettings(newSettings);
      
      if (updates.enabled && Platform.OS !== 'web') {
        Alert.alert(
          'Notifications Enabled',
          'You will receive daily reminders and progress updates. In a production app, this would request notification permissions.'
        );
      }
    } catch (error) {
      console.error('Error updating notification settings:', error);
    }
  }, [settings]);

  const scheduleReminder = useCallback((title: string, body: string, time?: Date) => {
    console.log('Scheduling notification:', { title, body, time });
    
    if (Platform.OS === 'web') {
      console.log('Web notifications not supported in this demo');
      return;
    }
  }, []);

  return useMemo(() => ({
    settings,
    isLoading,
    updateSettings,
    scheduleReminder,
  }), [settings, isLoading, updateSettings, scheduleReminder]);
});
