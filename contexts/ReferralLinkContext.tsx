import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback, useMemo } from 'react';
import * as Linking from 'expo-linking';

const REFERRAL_LINK_KEY = '@fitness_pending_referral_link';

export interface ReferralLinkData {
  referrerCode: string;
  detectedAt: string;
  source: 'deeplink' | 'manual';
}

export const [ReferralLinkProvider, useReferralLink] = createContextHook(() => {
  const [pendingReferralLink, setPendingReferralLink] = useState<ReferralLinkData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadPendingReferral = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(REFERRAL_LINK_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setPendingReferralLink(parsed);
        console.log('📎 Loaded pending referral link:', parsed);
      }
    } catch (error) {
      console.error('Error loading pending referral:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const savePendingReferral = useCallback(async (data: ReferralLinkData) => {
    try {
      await AsyncStorage.setItem(REFERRAL_LINK_KEY, JSON.stringify(data));
      setPendingReferralLink(data);
      console.log('💾 Saved pending referral link:', data);
    } catch (error) {
      console.error('Error saving pending referral:', error);
    }
  }, []);

  const clearPendingReferral = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(REFERRAL_LINK_KEY);
      setPendingReferralLink(null);
      console.log('🗑️ Cleared pending referral link');
    } catch (error) {
      console.error('Error clearing pending referral:', error);
    }
  }, []);

  const parseReferralFromUrl = useCallback((url: string): string | null => {
    try {
      const parsed = Linking.parse(url);
      const referrerCode = parsed.queryParams?.ref || parsed.queryParams?.referral || parsed.queryParams?.code;
      
      if (typeof referrerCode === 'string' && referrerCode.trim().length > 0) {
        console.log('🔍 Detected referral code from URL:', referrerCode);
        return referrerCode.trim().toUpperCase();
      }
      
      return null;
    } catch (error) {
      console.error('Error parsing referral from URL:', error);
      return null;
    }
  }, []);

  const handleDeepLink = useCallback(async (url: string) => {
    const referrerCode = parseReferralFromUrl(url);
    
    if (referrerCode) {
      const referralData: ReferralLinkData = {
        referrerCode,
        detectedAt: new Date().toISOString(),
        source: 'deeplink',
      };
      await savePendingReferral(referralData);
      return true;
    }
    
    return false;
  }, [parseReferralFromUrl, savePendingReferral]);

  useEffect(() => {
    loadPendingReferral();

    const getInitialUrl = async () => {
      try {
        const initialUrl = await Linking.getInitialURL();
        if (initialUrl) {
          console.log('🔗 Initial URL detected:', initialUrl);
          await handleDeepLink(initialUrl);
        }
      } catch (error) {
        console.error('Error getting initial URL:', error);
      }
    };

    getInitialUrl();

    const subscription = Linking.addEventListener('url', (event) => {
      console.log('🔗 Deep link received:', event.url);
      handleDeepLink(event.url);
    });

    return () => {
      subscription.remove();
    };
  }, [loadPendingReferral, handleDeepLink]);

  return useMemo(() => ({
    pendingReferralLink,
    isLoading,
    savePendingReferral,
    clearPendingReferral,
    hasPendingReferral: !!pendingReferralLink,
  }), [pendingReferralLink, isLoading, savePendingReferral, clearPendingReferral]);
});
