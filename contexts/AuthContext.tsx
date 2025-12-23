import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback, useMemo } from 'react';

const AUTH_KEY = '@fitness_auth';
const GUEST_SESSIONS_KEY = '@fitness_guest_sessions';
const ACCOUNTS_KEY = '@fitness_accounts';
const RESET_FLAG_KEY = '@fitness_reset_v1_completed';
const STORAGE_VERSION_KEY = '@fitness_storage_version';
const CURRENT_STORAGE_VERSION = '3.0';
const REFERRAL_STATE_KEY = '@fitness_referral_state';
const USERNAME_RESERVATIONS_KEY = '@fitness_username_reservations';
const AUTH_TOKEN_KEY = '@fitness_auth_token';
const REFERRAL_CLAIMED_KEY = '@fitness_referral_claimed';

export type AuthProvider = 'email' | 'google' | 'apple' | 'guest';

export interface AuthUser {
  id: string;
  username?: string;
  email?: string;
  name?: string;
  isGuest: boolean;
  provider: AuthProvider;
  createdAt: string;
  guestSessionName?: string;
}

export interface AuthToken {
  userId: string;
  token: string;
  expiresAt: string;
  createdAt: string;
}

export interface StoredAccount {
  id: string;
  username: string;
  email?: string;
  passwordHash: string;
  provider: AuthProvider;
  linkedProviders: AuthProvider[];
  createdAt: string;
}

export const [AuthContextProvider, useAuth] = createContextHook(() => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isTokenValid = (token: AuthToken): boolean => {
    const expiryDate = new Date(token.expiresAt);
    return expiryDate > new Date();
  };

  const generateAuthToken = (userId: string): AuthToken => {
    const token = `${userId}_${Date.now()}_${Math.random().toString(36).substring(2)}`;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);
    return {
      userId,
      token,
      expiresAt: expiresAt.toISOString(),
      createdAt: new Date().toISOString(),
    };
  };

  const loadAuth = async () => {
    try {
      console.log('🔐 AUTH: Loading authentication state...');
      
      const [authData, tokenData] = await AsyncStorage.multiGet([AUTH_KEY, AUTH_TOKEN_KEY]);
      const authString = authData[1];
      const tokenString = tokenData[1];

      if (!tokenString || !authString) {
        console.log('ℹ️ AUTH: No session found');
        setUser(null);
        setIsLoading(false);
        return;
      }

      const token: AuthToken = JSON.parse(tokenString);
      const authUser: AuthUser = JSON.parse(authString);

      if (!isTokenValid(token)) {
        console.log('⚠️ AUTH: Token expired - clearing session');
        await AsyncStorage.multiRemove([AUTH_KEY, AUTH_TOKEN_KEY]);
        setUser(null);
        setIsLoading(false);
        return;
      }

      if (authUser.username?.toLowerCase() === 'jj') {
        console.log('👨‍💻 AUTH: Developer account detected - forcing re-login');
        await AsyncStorage.multiRemove([AUTH_KEY, AUTH_TOKEN_KEY]);
        setUser(null);
        setIsLoading(false);
        return;
      }

      console.log('✅ AUTH: Valid session restored for:', authUser.username || authUser.id);
      setUser(authUser);
      setIsLoading(false);
    } catch (error) {
      console.error('❌ AUTH: Error loading session:', error);
      await AsyncStorage.multiRemove([AUTH_KEY, AUTH_TOKEN_KEY]);
      setUser(null);
      setIsLoading(false);
    }
  };

  const initializeAuth = useCallback(async () => {
    try {
      const storageVersion = await AsyncStorage.getItem(STORAGE_VERSION_KEY);
      
      if (storageVersion !== CURRENT_STORAGE_VERSION) {
        console.log('📦 Storage version updated to v' + CURRENT_STORAGE_VERSION);
        await AsyncStorage.setItem(STORAGE_VERSION_KEY, CURRENT_STORAGE_VERSION);
        await AsyncStorage.setItem(RESET_FLAG_KEY, 'true');
      }
      
      console.log('✅ Storage initialized (v' + CURRENT_STORAGE_VERSION + ')');
    } catch (error) {
      console.error('❌ Error during initialization:', error);
    } finally {
      await loadAuth();
    }
  }, []);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  const hashPassword = (password: string): string => {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  };

  const loadAccounts = async (): Promise<StoredAccount[]> => {
    try {
      const accountsData = await AsyncStorage.getItem(ACCOUNTS_KEY);
      return accountsData ? JSON.parse(accountsData) : [];
    } catch (error) {
      console.error('Error loading accounts:', error);
      return [];
    }
  };

  const saveAccounts = async (accounts: StoredAccount[]) => {
    try {
      await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch (error) {
      console.error('Error saving accounts:', error);
    }
  };

  const _reserveUsername = async (username: string, userId: string) => {
    try {
      const reservationsData = await AsyncStorage.getItem(USERNAME_RESERVATIONS_KEY);
      let reservations: Record<string, { userId: string; timestamp: string }> = {};
      
      if (reservationsData) {
        reservations = JSON.parse(reservationsData);
      }

      reservations[username.toLowerCase()] = {
        userId,
        timestamp: new Date().toISOString(),
      };

      await AsyncStorage.setItem(USERNAME_RESERVATIONS_KEY, JSON.stringify(reservations));
    } catch (error) {
      console.error('Error reserving username:', error);
    }
  };

  const releaseUsername = async (username: string) => {
    try {
      const reservationsData = await AsyncStorage.getItem(USERNAME_RESERVATIONS_KEY);
      if (!reservationsData) return;

      const reservations: Record<string, { userId: string; timestamp: string }> = JSON.parse(reservationsData);
      delete reservations[username.toLowerCase()];
      await AsyncStorage.setItem(USERNAME_RESERVATIONS_KEY, JSON.stringify(reservations));
    } catch (error) {
      console.error('Error releasing username:', error);
    }
  };

  const cleanExpiredReservations = async () => {
    try {
      const reservationsData = await AsyncStorage.getItem(USERNAME_RESERVATIONS_KEY);
      if (!reservationsData) return;

      const reservations: Record<string, { userId: string; timestamp: string }> = JSON.parse(reservationsData);
      const now = new Date();
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      let cleaned = false;
      for (const [username, reservation] of Object.entries(reservations)) {
        const reservationDate = new Date(reservation.timestamp);
        if (reservationDate < oneDayAgo) {
          delete reservations[username];
          cleaned = true;
        }
      }

      if (cleaned) {
        await AsyncStorage.setItem(USERNAME_RESERVATIONS_KEY, JSON.stringify(reservations));
      }
    } catch (error) {
      console.error('Error cleaning expired reservations:', error);
    }
  };

  const signUp = useCallback(async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const normalizedUsername = username.toLowerCase().trim();
    
    if (!normalizedUsername || normalizedUsername.length === 0) {
      console.log('❌ Signup validation failed: Username is required');
      return { success: false, error: 'Username is required' };
    }
    if (!password || password.length < 8) {
      console.log('❌ Signup validation failed: Password too short');
      return { success: false, error: 'Password must be at least 8 characters' };
    }

    try {
      console.log('🔄 Starting signup process for:', normalizedUsername);
      await cleanExpiredReservations();

      const accounts = await loadAccounts();
      console.log('📊 Current accounts in database:', accounts.length);
      console.log('🔍 Checking username availability:', normalizedUsername);
      
      console.log('🔍 All existing usernames:', accounts.map(a => `${a.username.toLowerCase()} (${a.id})`));
      
      const completedAccounts = [];
      const incompleteAccounts = [];
      
      for (const acc of accounts) {
        const onboardingKey = `@fitness_onboarding_completed_${acc.id}`;
        const completed = await AsyncStorage.getItem(onboardingKey);
        if (completed === 'true') {
          completedAccounts.push(acc);
        } else {
          incompleteAccounts.push(acc);
        }
      }
      
      console.log('📝 Completed accounts found:', completedAccounts.length);
      console.log('📝 Incomplete accounts found:', incompleteAccounts.length);
      
      if (completedAccounts.length > 0) {
        console.log('📝 Completed usernames:', completedAccounts.map(acc => acc.username.toLowerCase()));
      }
      
      const existingIncompleteAccount = incompleteAccounts.find(acc => 
        acc.username.toLowerCase() === normalizedUsername
      );
      
      if (existingIncompleteAccount) {
        console.log('⚠️ Found incomplete account with same username, will reuse:', existingIncompleteAccount.id);
        console.log('🔄 Reusing existing incomplete account instead of creating duplicate');
        
        const reusedUser: AuthUser = {
          id: existingIncompleteAccount.id,
          username: existingIncompleteAccount.username,
          email: existingIncompleteAccount.email,
          name: existingIncompleteAccount.username,
          isGuest: false,
          provider: 'email',
          createdAt: existingIncompleteAccount.createdAt,
        };
        
        console.log('🔐 Creating authentication token...');
        const authToken = generateAuthToken(existingIncompleteAccount.id);
        
        console.log('💾 Saving auth session...');
        await Promise.all([
          AsyncStorage.setItem(AUTH_KEY, JSON.stringify(reusedUser)),
          AsyncStorage.setItem(AUTH_TOKEN_KEY, JSON.stringify(authToken)),
          AsyncStorage.setItem(REFERRAL_STATE_KEY, 'pending'),
        ]);
        
        setUser(reusedUser);
        console.log('✅ Sign-up successful (reused incomplete account)!');
        console.log('✅ Token created, session active');
        console.log('✅ User ID:', existingIncompleteAccount.id);
        console.log('🛑 SIGNUP FLOW: New signup (reusing incomplete) - will go through onboarding');
        return { success: true };
      }
      
      const existingCompletedAccount = completedAccounts.find(acc => 
        acc.username.toLowerCase() === normalizedUsername
      );

      if (existingCompletedAccount) {
        console.log('❌ Username collision detected (completed account):', existingCompletedAccount.username);
        console.log('❌ This username is taken by a completed account.');
        return { success: false, error: 'Username already exists' };
      }
      
      console.log('✅ Username available, creating account...');

      const newAccount: StoredAccount = {
        id: `user_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        username: normalizedUsername,
        email: undefined,
        passwordHash: hashPassword(password),
        provider: 'email',
        linkedProviders: ['email'],
        createdAt: new Date().toISOString(),
      };

      console.log('💾 Saving account to database...');
      accounts.push(newAccount);
      await saveAccounts(accounts);
      console.log('✅ Account saved to database');

      const newUser: AuthUser = {
        id: newAccount.id,
        username: newAccount.username,
        email: newAccount.email,
        name: newAccount.username,
        isGuest: false,
        provider: 'email',
        createdAt: newAccount.createdAt,
      };

      console.log('🔐 Creating authentication token...');
      const authToken = generateAuthToken(newAccount.id);
      
      console.log('💾 Saving auth session...');
      await Promise.all([
        AsyncStorage.setItem(AUTH_KEY, JSON.stringify(newUser)),
        AsyncStorage.setItem(AUTH_TOKEN_KEY, JSON.stringify(authToken)),
        AsyncStorage.setItem(REFERRAL_STATE_KEY, 'pending'),
      ]);
      
      setUser(newUser);
      console.log('✅ Sign-up successful!');
      console.log('✅ Token created, session active');
      console.log('✅ User ID:', newAccount.id);
      console.log('🛑 SIGNUP FLOW: Brand new account created - will go through onboarding');
      console.log('⚠️ Username will be permanently reserved after onboarding completion');
      return { success: true };
    } catch (error) {
      console.error('❌ Critical error during sign-up:', error);
      if (error instanceof Error) {
        console.error('❌ Error details:', error.message, error.stack);
      }
      return { success: false, error: 'Failed to create account. Please try again.' };
    }
  }, []);

  const signIn = useCallback(async (usernameOrEmail: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const normalizedUsername = usernameOrEmail.toLowerCase().trim();
    
    if (!normalizedUsername || !password) {
      console.log('❌ Login validation failed: Missing credentials');
      return { success: false, error: 'Username and password are required' };
    }

    try {
      console.log('🔐 Attempting login for:', normalizedUsername);
      
      if (normalizedUsername === 'jj' && password.trim() === 'jsjsjsjsj') {
        console.log('👨‍💻 Developer account detected - manual login');
        
        const devProfile: AuthUser = {
          id: 'dev_jj',
          username: 'jj',
          email: 'dev@unnamed-fitness-demo.com',
          name: 'JJ (Developer)',
          isGuest: false,
          provider: 'email',
          createdAt: new Date().toISOString(),
        };

        const devToken = generateAuthToken('dev_jj');
        
        const existingProfile = await AsyncStorage.getItem(`@fitness_user_profile_dev_jj`);
        const existingOnboarding = await AsyncStorage.getItem(`@fitness_onboarding_completed_dev_jj`);
        
        if (!existingProfile || existingOnboarding !== 'true') {
          console.log('📝 Creating default developer profile');
          const devUserProfile = {
            id: 'dev_jj',
            age: 30,
            gender: 'male' as const,
            weight: 180,
            height: 72,
            goals: ['maintain'],
            activityLevel: 'moderate' as const,
            metabolism: 'average' as const,
            unitPreference: 'imperial' as const,
            selectedAmenities: ['dumbbells', 'barbell', 'machines', 'bodyweight', 'pullupBar', 'cables'],
            workoutSplit: 'upper_lower' as const,
            daysPerWeek: 4,
            medicalConditions: [],
            referralCode: 'DEV_JJ',
            subscriptionTier: 'pro' as const,
            healthSyncEnabled: false,
            createdAt: new Date().toISOString(),
          };
          
          await Promise.all([
            AsyncStorage.setItem(`@fitness_user_profile_dev_jj`, JSON.stringify(devUserProfile)),
            AsyncStorage.setItem(`@fitness_onboarding_completed_dev_jj`, 'true'),
          ]);
          console.log('✅ Developer profile created with complete data');
        } else {
          console.log('✅ Developer profile already exists - preserving existing data');
        }
        
        await Promise.all([
          AsyncStorage.setItem(AUTH_KEY, JSON.stringify(devProfile)),
          AsyncStorage.setItem(AUTH_TOKEN_KEY, JSON.stringify(devToken)),
        ]);
        
        console.log('✅ Developer auth data saved, verifying persistence...');
        const verification = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
        console.log('✅ Token persisted:', !!verification);
        
        setUser(devProfile);
        console.log('✅ Developer login successful - instant access granted');
        return { success: true };
      }
      
      const accounts = await loadAccounts();
      console.log('📊 Total accounts in database:', accounts.length);
      
      const accountExists = accounts.find(acc => 
        acc.username.toLowerCase() === normalizedUsername
      );
      
      if (!accountExists) {
        console.log('❌ Username not found:', normalizedUsername);
        return { success: false, error: 'Wrong username or password' };
      }
      
      console.log('✅ Username found, checking password...');
      const passwordMatches = accountExists.passwordHash === hashPassword(password);
      
      if (!passwordMatches) {
        console.log('❌ Password does not match');
        return { success: false, error: 'Wrong username or password' };
      }
      
      console.log('✅ Password matches, verifying user data...');
      
      const userId = accountExists.id;
      const profileKey = `@fitness_user_profile_${userId}`;
      const onboardingKey = `@fitness_onboarding_completed_${userId}`;
      
      const [existingProfile, onboardingCompleted] = await Promise.all([
        AsyncStorage.getItem(profileKey),
        AsyncStorage.getItem(onboardingKey),
      ]);
      
      console.log('🔍 LOGIN FLOW: Checking existing data for user:', userId);
      console.log('📊 Profile exists:', !!existingProfile);
      console.log('📊 Onboarding flag:', onboardingCompleted);
      
      if (onboardingCompleted !== 'true' || !existingProfile) {
        console.log('⚠️ WARNING: User data missing or incomplete');
        console.log('⚠️ Profile data:', existingProfile ? 'EXISTS' : 'MISSING');
        console.log('⚠️ Onboarding flag:', onboardingCompleted || 'MISSING');
        
        await AsyncStorage.setItem('@fitness_onboarding_restart_message', 
          'Sorry, something went wrong loading your setup. Please go through onboarding again — your data will sync back when done.'
        );
        
        console.log('🔄 Marking for onboarding restart with message');
      } else {
        console.log('✅ All user data verified - ready for home screen');
        await AsyncStorage.removeItem('@fitness_onboarding_restart_message');
      }
      
      const authUser: AuthUser = {
        id: accountExists.id,
        username: accountExists.username,
        email: accountExists.email,
        name: accountExists.username,
        isGuest: false,
        provider: accountExists.provider,
        createdAt: accountExists.createdAt,
      };
      
      console.log('💾 Saving auth data to persistent storage...');
      const authToken = generateAuthToken(accountExists.id);
      await Promise.all([
        AsyncStorage.setItem(AUTH_KEY, JSON.stringify(authUser)),
        AsyncStorage.setItem(AUTH_TOKEN_KEY, JSON.stringify(authToken)),
      ]);
      
      console.log('✅ Auth data saved, verifying persistence...');
      const [savedAuthData, savedTokenData] = await Promise.all([
        AsyncStorage.getItem(AUTH_KEY),
        AsyncStorage.getItem(AUTH_TOKEN_KEY),
      ]);
      console.log('✅ Auth persisted:', !!savedAuthData);
      console.log('✅ Token persisted:', !!savedTokenData);
      
      setUser(authUser);
      console.log('✅ Sign-in successful - User:', authUser.username);
      console.log('✅ Token created, session active');
      console.log('📊 User Data Status:');
      console.log('   - Onboarding Complete:', onboardingCompleted === 'true');
      console.log('   - Profile Exists:', !!existingProfile);
      console.log('   - User ID:', userId);
      
      if (onboardingCompleted === 'true' && existingProfile) {
        console.log('✅ LOGIN SUCCESS: Complete user data - directing to home');
      } else {
        console.log('⚠️ LOGIN INCOMPLETE: Missing data - will restart onboarding');
      }
      
      return { success: true };
    } catch (error) {
      console.error('❌ Error during sign-in:', error);
      return { success: false, error: 'Connection issue, try again' };
    }
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<{ success: boolean; error?: string; needsLink?: boolean; existingUsername?: string; isNewUser?: boolean }> => {
    return { success: false, error: 'Google and Apple sign-up coming soon' };
  }, []);

  const signInWithApple = useCallback(async (): Promise<{ success: boolean; error?: string; needsLink?: boolean; existingUsername?: string; isNewUser?: boolean }> => {
    return { success: false, error: 'Google and Apple sign-up coming soon' };
  }, []);

  const loadGuestSessions = async (): Promise<AuthUser[]> => {
    try {
      const sessionsData = await AsyncStorage.getItem(GUEST_SESSIONS_KEY);
      return sessionsData ? JSON.parse(sessionsData) : [];
    } catch (error) {
      console.error('Error loading guest sessions:', error);
      return [];
    }
  };

  const saveGuestSessions = async (sessions: AuthUser[]) => {
    try {
      await AsyncStorage.setItem(GUEST_SESSIONS_KEY, JSON.stringify(sessions));
    } catch (error) {
      console.error('Error saving guest sessions:', error);
    }
  };

  const continueAsGuest = useCallback(async (sessionName?: string): Promise<{ success: boolean; error?: string; sessionName?: string }> => {
    try {
      const guestSessions = await loadGuestSessions();
      const guestNumber = guestSessions.length + 1;
      const defaultSessionName = `Guest ${guestNumber}`;
      
      const guestUser: AuthUser = {
        id: `guest_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        isGuest: true,
        provider: 'guest',
        createdAt: new Date().toISOString(),
        guestSessionName: sessionName || defaultSessionName,
      };

      guestSessions.push(guestUser);
      await saveGuestSessions(guestSessions);
      
      const authToken = generateAuthToken(guestUser.id);
      await Promise.all([
        AsyncStorage.setItem(AUTH_KEY, JSON.stringify(guestUser)),
        AsyncStorage.setItem(AUTH_TOKEN_KEY, JSON.stringify(authToken)),
        AsyncStorage.setItem(REFERRAL_STATE_KEY, 'skipped'),
      ]);
      setUser(guestUser);
      console.log('✅ Guest session created - token active');
      return { success: true, sessionName: guestUser.guestSessionName };
    } catch (error) {
      console.error('Error continuing as guest:', error);
      return { success: false, error: 'An error occurred' };
    }
  }, []);

  const getReferralState = useCallback(async (): Promise<'pending' | 'entered' | 'skipped' | null> => {
    try {
      const state = await AsyncStorage.getItem(REFERRAL_STATE_KEY);
      return (state as 'pending' | 'entered' | 'skipped') || null;
    } catch (error) {
      console.error('Error getting referral state:', error);
      return null;
    }
  }, []);

  const setReferralState = useCallback(async (state: 'entered' | 'skipped') => {
    try {
      await AsyncStorage.setItem(REFERRAL_STATE_KEY, state);
      console.log('✅ Referral state set to:', state);
    } catch (error) {
      console.error('Error setting referral state:', error);
    }
  }, []);

  const markReferralClaimed = useCallback(async (referralCode: string) => {
    try {
      await AsyncStorage.setItem(REFERRAL_CLAIMED_KEY, JSON.stringify({
        code: referralCode,
        claimedAt: new Date().toISOString(),
      }));
      console.log('✅ Referral marked as claimed:', referralCode);
    } catch (error) {
      console.error('Error marking referral as claimed:', error);
    }
  }, []);

  const hasClaimedReferral = useCallback(async (): Promise<boolean> => {
    try {
      const claimed = await AsyncStorage.getItem(REFERRAL_CLAIMED_KEY);
      return !!claimed;
    } catch (error) {
      console.error('Error checking referral claim status:', error);
      return false;
    }
  }, []);

  const signOut = useCallback(async (onComplete?: () => void) => {
    try {
      const isGuest = user?.isGuest || false;
      const userId = user?.id;
      
      await AsyncStorage.multiRemove([AUTH_KEY, AUTH_TOKEN_KEY, REFERRAL_STATE_KEY]);
      
      if (isGuest && userId) {
        await AsyncStorage.removeItem(`@fitness_user_profile_${userId}`);
        await AsyncStorage.removeItem(`@fitness_daily_logs_${userId}`);
        await AsyncStorage.removeItem(`@fitness_progress_${userId}`);
        await AsyncStorage.removeItem(`@fitness_weekly_schedule_${userId}`);
        await AsyncStorage.removeItem(`@fitness_onboarding_completed_${userId}`);
        await AsyncStorage.removeItem(`@fitness_daily_tracker_${userId}`);
        await AsyncStorage.removeItem(`@fitness_workout_logs_${userId}`);
        
        const guestSessions = await loadGuestSessions();
        const updatedSessions = guestSessions.filter(session => session.id !== userId);
        await saveGuestSessions(updatedSessions);
        
        console.log('Guest signed out - session data cleared from storage');
      } else {
        console.log('Signed out successfully - account data preserved');
      }
      
      setUser(null);
      
      if (onComplete) {
        setTimeout(onComplete, 100);
      }
    } catch (error) {
      console.error('Error signing out:', error);
    }
  }, [user]);

  const clearData = useCallback(async (onComplete?: () => void) => {
    try {
      const isGuest = user?.isGuest || false;
      const userId = user?.id;
      
      if (!userId) {
        console.error('Cannot clear data: No user ID');
        return;
      }
      
      await AsyncStorage.removeItem(`@fitness_user_profile_${userId}`);
      await AsyncStorage.removeItem(`@fitness_daily_logs_${userId}`);
      await AsyncStorage.removeItem(`@fitness_progress_${userId}`);
      await AsyncStorage.removeItem(`@fitness_weekly_schedule_${userId}`);
      await AsyncStorage.removeItem(`@fitness_onboarding_completed_${userId}`);
      await AsyncStorage.removeItem(`@fitness_daily_tracker_${userId}`);
      await AsyncStorage.removeItem(`@fitness_workout_logs_${userId}`);
      
      if (isGuest) {
        await AsyncStorage.removeItem(AUTH_KEY);
        setUser(null);
        console.log('Guest data cleared - logged out');
      } else {
        console.log('User data cleared - account preserved');
      }
      
      if (onComplete) {
        setTimeout(onComplete, 100);
      }
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  }, [user]);

  const deleteAccount = useCallback(async (): Promise<{ success: boolean; error?: string }> => {
    if (!user || user.isGuest) {
      return { success: false, error: 'Cannot delete guest account' };
    }

    try {
      const accounts = await loadAccounts();
      const accountToDelete = accounts.find(acc => acc.id === user.id);
      const updatedAccounts = accounts.filter(acc => acc.id !== user.id);
      await saveAccounts(updatedAccounts);

      if (accountToDelete) {
        await releaseUsername(accountToDelete.username);
      }

      const userId = user.id;
      await AsyncStorage.multiRemove([AUTH_KEY, AUTH_TOKEN_KEY, REFERRAL_STATE_KEY]);
      await AsyncStorage.removeItem(`@fitness_user_profile_${userId}`);
      await AsyncStorage.removeItem(`@fitness_daily_logs_${userId}`);
      await AsyncStorage.removeItem(`@fitness_progress_${userId}`);
      await AsyncStorage.removeItem(`@fitness_weekly_schedule_${userId}`);
      await AsyncStorage.removeItem(`@fitness_onboarding_completed_${userId}`);
      await AsyncStorage.removeItem(`@fitness_daily_tracker_${userId}`);
      await AsyncStorage.removeItem(`@fitness_workout_logs_${userId}`);
      await AsyncStorage.removeItem(`@fitness_onboarding_completion_${userId}`);
      
      setUser(null);
      console.log('Account deleted successfully - all user data removed');
      return { success: true };
    } catch (error) {
      console.error('Error deleting account:', error);
      return { success: false, error: 'An error occurred during account deletion' };
    }
  }, [user]);

  const getGuestSessions = useCallback(async (): Promise<AuthUser[]> => {
    return await loadGuestSessions();
  }, []);

  const switchToGuestSession = useCallback(async (guestId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const guestSessions = await loadGuestSessions();
      const guestSession = guestSessions.find(session => session.id === guestId);
      
      if (!guestSession) {
        return { success: false, error: 'Guest session not found' };
      }
      
      const authToken = generateAuthToken(guestSession.id);
      await Promise.all([
        AsyncStorage.setItem(AUTH_KEY, JSON.stringify(guestSession)),
        AsyncStorage.setItem(AUTH_TOKEN_KEY, JSON.stringify(authToken)),
      ]);
      setUser(guestSession);
      console.log('✅ Switched to guest session:', guestSession.guestSessionName);
      return { success: true };
    } catch (error) {
      console.error('Error switching guest session:', error);
      return { success: false, error: 'An error occurred' };
    }
  }, []);

  return useMemo(() => ({
    user,
    isLoading,
    isAuthenticated: !!user,
    signUp,
    signIn,
    signInWithGoogle,
    signInWithApple,
    continueAsGuest,
    signOut,
    clearData,
    deleteAccount,
    getGuestSessions,
    switchToGuestSession,
    getReferralState,
    setReferralState,
    markReferralClaimed,
    hasClaimedReferral,
  }), [user, isLoading, signUp, signIn, signInWithGoogle, signInWithApple, continueAsGuest, signOut, clearData, deleteAccount, getGuestSessions, switchToGuestSession, getReferralState, setReferralState, markReferralClaimed, hasClaimedReferral]);
});
