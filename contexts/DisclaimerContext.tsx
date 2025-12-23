import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const DISCLAIMER_KEY_PREFIX = '@fitness_disclaimer_accepted_';

export const [DisclaimerProvider, useDisclaimer] = createContextHook(() => {
  const { user } = useAuth();
  const [hasAcceptedDisclaimer, setHasAcceptedDisclaimer] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const getDisclaimerKey = useCallback((): string => {
    if (!user) return `${DISCLAIMER_KEY_PREFIX}guest`;
    return `${DISCLAIMER_KEY_PREFIX}${user.id}`;
  }, [user]);

  useEffect(() => {
    const loadDisclaimerStatus = async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }

      try {
        const key = getDisclaimerKey();
        const status = await AsyncStorage.getItem(key);
        setHasAcceptedDisclaimer(status === 'true');
      } catch (error) {
        console.error('Error loading disclaimer status:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadDisclaimerStatus();
  }, [user, getDisclaimerKey]);

  const acceptDisclaimer = useCallback(async () => {
    if (!user) return;

    try {
      const key = getDisclaimerKey();
      await AsyncStorage.setItem(key, 'true');
      setHasAcceptedDisclaimer(true);
      console.log('✅ Disclaimer accepted for user:', user.id);
    } catch (error) {
      console.error('Error saving disclaimer acceptance:', error);
    }
  }, [user, getDisclaimerKey]);

  return {
    hasAcceptedDisclaimer,
    isLoading,
    acceptDisclaimer,
  };
});
