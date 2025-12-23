import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback, useMemo } from 'react';

export type ThemeMode = 'light' | 'dark';

const THEME_KEY = '@fitness_theme_preference';

export const [ThemeProvider, useTheme] = createContextHook(() => {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const saved = await AsyncStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') {
        setTheme(saved);
      } else {
        setTheme('dark');
        await AsyncStorage.setItem(THEME_KEY, 'dark');
      }
    } catch (error) {
      console.error('Error loading theme:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTheme = useCallback(async () => {
    const newTheme: ThemeMode = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    try {
      await AsyncStorage.setItem(THEME_KEY, newTheme);
      console.log('✅ Theme saved:', newTheme);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  }, [theme]);

  const setThemeMode = useCallback(async (mode: ThemeMode) => {
    setTheme(mode);
    try {
      await AsyncStorage.setItem(THEME_KEY, mode);
      console.log('✅ Theme saved:', mode);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  }, []);

  return useMemo(() => ({
    theme,
    isLoading,
    toggleTheme,
    setThemeMode,
  }), [theme, isLoading, toggleTheme, setThemeMode]);
});
