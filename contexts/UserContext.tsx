import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { UserProfile, Macros, DailyLog, Meal, ProgressEntry, WorkoutDay } from '@/types/user';
import { calculateMacros, calculateBMRWithBodyFat, calculateBaselineTDEE } from '@/utils/calculator';
import { convertAllBodyStats } from '@/utils/unitConversion';
import { useAuth } from './AuthContext';
import { 
  getOnboardingCompletion, 
  saveOnboardingCompletion,
  checkOnboardingStatus,
  migrateOnboardingData,
  ONBOARDING_VERSIONS,
  CURRENT_ONBOARDING_VERSION,
  OnboardingCompletion
} from '@/utils/onboardingVersions';

const USER_PROFILE_KEY_PREFIX = '@fitness_user_profile_';
const DAILY_LOGS_KEY_PREFIX = '@fitness_daily_logs_';
const PROGRESS_KEY_PREFIX = '@fitness_progress_';
const WEEKLY_SCHEDULE_KEY_PREFIX = '@fitness_weekly_schedule_';
const ONBOARDING_COMPLETED_KEY_PREFIX = '@fitness_onboarding_completed_';

export type WeekDay = 'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';

export interface DaySchedule {
  workoutType: string;
  duration: number;
  focusMuscles: string[];
  workout?: WorkoutDay;
}

export interface BodyfatGoal {
  targetBodyfat: number;
  setDate: string;
  currentBodyfat: number;
}

export const [UserProvider, useUser] = createContextHook(() => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [macros, setMacros] = useState<Macros | null>(null);
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);
  const [progressEntries, setProgressEntries] = useState<ProgressEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [onboardingCompletion, setOnboardingCompletion] = useState<OnboardingCompletion | null>(null);
  const [needsOnboardingUpdate, setNeedsOnboardingUpdate] = useState(false);
  const [missingOnboardingFields, setMissingOnboardingFields] = useState<string[]>([]);
  const [bodyfatGoal, setBodyfatGoal] = useState<BodyfatGoal | null>(null);
  const [weeklySchedule, setWeeklySchedule] = useState<Record<WeekDay, DaySchedule | null>>({
    Sun: null,
    Mon: null,
    Tue: null,
    Wed: null,
    Thu: null,
    Fri: null,
    Sat: null,
  });

  const getUserStorageKey = useCallback((keyPrefix: string): string => {
    if (!user) return `${keyPrefix}guest`;
    return `${keyPrefix}${user.id}`;
  }, [user]);

  const saveWeeklySchedule = useCallback(async (schedule: Record<WeekDay, DaySchedule | null>) => {
    if (!user) return;
    try {
      const storageKey = getUserStorageKey(WEEKLY_SCHEDULE_KEY_PREFIX);
      await AsyncStorage.setItem(storageKey, JSON.stringify(schedule));
      setWeeklySchedule(schedule);
    } catch (error) {
      console.error('Error saving weekly schedule:', error);
    }
  }, [user, getUserStorageKey]);

  const updateDaySchedule = useCallback(async (day: WeekDay, schedule: DaySchedule | null) => {
    const updatedSchedule = { ...weeklySchedule, [day]: schedule };
    await saveWeeklySchedule(updatedSchedule);
  }, [weeklySchedule, saveWeeklySchedule]);



  useEffect(() => {
    if (profile) {
      const calculatedMacros = calculateMacros(profile);
      setMacros(calculatedMacros);
    }
  }, [profile]);

  const loadUserData = useCallback(async (forceRefresh = false) => {
    if (!user) {
      setIsLoading(false);
      setHasCompletedOnboarding(false);
      return;
    }

    try {
      console.log('💾 Loading user data for:', user.id);
      const [profileData, logsData, progressData, scheduleData, onboardingData] = await Promise.all([
        AsyncStorage.getItem(getUserStorageKey(USER_PROFILE_KEY_PREFIX)),
        AsyncStorage.getItem(getUserStorageKey(DAILY_LOGS_KEY_PREFIX)),
        AsyncStorage.getItem(getUserStorageKey(PROGRESS_KEY_PREFIX)),
        AsyncStorage.getItem(getUserStorageKey(WEEKLY_SCHEDULE_KEY_PREFIX)),
        AsyncStorage.getItem(getUserStorageKey(ONBOARDING_COMPLETED_KEY_PREFIX)),
      ]);
      
      console.log('🔍 USER CONTEXT: Loading data for user:', user.id);
      console.log('📊 Onboarding flag:', onboardingData);
      console.log('📊 Profile data exists:', !!profileData);

      let parsedProfile: UserProfile | null = null;

      if (profileData && typeof profileData === 'string' && profileData.trim().length > 0) {
        if (!profileData.startsWith('{') && !profileData.startsWith('[')) {
          console.error('❌ Invalid profile data format, clearing...');
          await AsyncStorage.removeItem(getUserStorageKey(USER_PROFILE_KEY_PREFIX));
        } else {
          try {
            let parsed = JSON.parse(profileData);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
              if (!parsed.selectedAmenities) {
                parsed.selectedAmenities = [];
              }
              
              parsedProfile = parsed;
              setProfile(parsed);
              console.log('✅ USER CONTEXT: Profile loaded for user:', user.id);
            }
          } catch (parseError) {
            console.error('❌ Error parsing profile data:', parseError, 'Data:', profileData?.substring(0, 100));
            await AsyncStorage.removeItem(getUserStorageKey(USER_PROFILE_KEY_PREFIX));
          }
        }
      } else {
        console.log('⚠️ USER CONTEXT: No profile data found for user:', user.id);
      }

      if (onboardingData === 'true' && parsedProfile) {
        const existingCompletion = await getOnboardingCompletion(user.id);
        if (!existingCompletion) {
          await migrateOnboardingData(user.id, parsedProfile);
        }
      }

      const completion = await getOnboardingCompletion(user.id);
      setOnboardingCompletion(completion);

      // PRIMARY CHECK: If onboarding flag is explicitly 'true' AND profile exists, mark as complete
      if (onboardingData === 'true' && parsedProfile) {
        console.log('✅ USER CONTEXT: Onboarding flag is TRUE and profile exists');
        console.log('✅ USER CONTEXT: hasCompletedOnboarding set to TRUE');
        console.log('✅ USER CONTEXT: User will go to Home screen');
        setHasCompletedOnboarding(true);
        
        // Even if onboarding is complete, check if profile needs updates
        if (parsedProfile && parsedProfile.createdAt) {
          const status = checkOnboardingStatus(parsedProfile, completion);
          setNeedsOnboardingUpdate(status.needsUpdate);
          setMissingOnboardingFields(status.missingFields);
          if (status.needsUpdate) {
            console.log('⚠️ Onboarding complete but needs update. Missing fields:', status.missingFields);
          }
        } else {
          setNeedsOnboardingUpdate(false);
          setMissingOnboardingFields([]);
        }
      } else if (onboardingData === 'true' && !parsedProfile) {
        console.log('❌ USER CONTEXT: Onboarding flag is TRUE but profile is MISSING');
        console.log('📍 USER CONTEXT: This is a critical error - data should exist');
        console.log('🚫 USER CONTEXT: Marking onboarding as INCOMPLETE to force re-setup');
        setHasCompletedOnboarding(false);
        setNeedsOnboardingUpdate(false);
        setMissingOnboardingFields([]);
      } else if (parsedProfile && parsedProfile.createdAt) {
        // SECONDARY CHECK: If flag is missing, validate profile completeness
        const status = checkOnboardingStatus(parsedProfile, completion);
        console.log('🔍 Onboarding status check (profile-based):', {
          isComplete: status.isComplete,
          needsUpdate: status.needsUpdate,
          missingFields: status.missingFields
        });
        setHasCompletedOnboarding(status.isComplete);
        setNeedsOnboardingUpdate(status.needsUpdate);
        setMissingOnboardingFields(status.missingFields);
        
        if (status.needsUpdate) {
          console.log('⚠️ Onboarding update needed. Missing fields:', status.missingFields);
        } else if (status.isComplete) {
          console.log('✅ Onboarding fully complete based on profile validation');
        }
      } else if (parsedProfile && !parsedProfile.createdAt) {
        console.log('⚠️ Profile missing createdAt field - marking as incomplete');
        setHasCompletedOnboarding(false);
      } else {
        console.log('⚠️ No profile and onboarding flag not true - marking as incomplete');
        setHasCompletedOnboarding(false);
      }

      if (logsData && typeof logsData === 'string' && logsData.trim().length > 0) {
        if (!logsData.startsWith('[')) {
          console.error('Invalid logs data format, clearing...');
          await AsyncStorage.removeItem(getUserStorageKey(DAILY_LOGS_KEY_PREFIX));
        } else {
          try {
            const parsed = JSON.parse(logsData);
            if (Array.isArray(parsed)) {
              setDailyLogs(parsed);
            }
          } catch (parseError) {
            console.error('Error parsing logs data:', parseError, 'Data:', logsData?.substring(0, 100));
            await AsyncStorage.removeItem(getUserStorageKey(DAILY_LOGS_KEY_PREFIX));
          }
        }
      }

      if (progressData && typeof progressData === 'string' && progressData.trim().length > 0) {
        if (!progressData.startsWith('[')) {
          console.error('Invalid progress data format, clearing...');
          await AsyncStorage.removeItem(getUserStorageKey(PROGRESS_KEY_PREFIX));
        } else {
          try {
            const parsed = JSON.parse(progressData);
            if (Array.isArray(parsed)) {
              setProgressEntries(parsed);
            }
          } catch (parseError) {
            console.error('Error parsing progress data:', parseError, 'Data:', progressData?.substring(0, 100));
            await AsyncStorage.removeItem(getUserStorageKey(PROGRESS_KEY_PREFIX));
          }
        }
      }

      if (scheduleData && typeof scheduleData === 'string' && scheduleData.trim().length > 0) {
        if (!scheduleData.startsWith('{')) {
          console.error('Invalid schedule data format, clearing...');
          await AsyncStorage.removeItem(getUserStorageKey(WEEKLY_SCHEDULE_KEY_PREFIX));
        } else {
          try {
            const parsed = JSON.parse(scheduleData);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
              setWeeklySchedule(parsed);
            }
          } catch (parseError) {
            console.error('Error parsing schedule data:', parseError, 'Data:', scheduleData?.substring(0, 100));
            await AsyncStorage.removeItem(getUserStorageKey(WEEKLY_SCHEDULE_KEY_PREFIX));
          }
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, getUserStorageKey]);

  useEffect(() => {
    if (user) {
      console.log('🔄 User changed, reloading data for:', user.id);
      console.log('💾 Loading all saved data from storage...');
      loadUserData(true);
    } else {
      console.log('🚶 No user logged in, clearing in-memory data');
      setProfile(null);
      setDailyLogs([]);
      setProgressEntries([]);
      setWeeklySchedule({
        Sun: null,
        Mon: null,
        Tue: null,
        Wed: null,
        Thu: null,
        Fri: null,
        Sat: null,
      });
      setHasCompletedOnboarding(false);
      setIsLoading(false);
    }
  }, [user?.id]);

  const saveProfile = useCallback(async (newProfile: Partial<UserProfile>) => {
    if (!user) {
      console.error('Cannot save profile: No user logged in');
      return;
    }

    try {
      const fullProfile: UserProfile = {
        id: user.id,
        age: newProfile.age!,
        gender: newProfile.gender!,
        weight: newProfile.weight!,
        height: newProfile.height!,
        goals: newProfile.goals || ['maintain'],
        activityLevel: newProfile.activityLevel!,
        metabolism: newProfile.metabolism!,
        unitPreference: newProfile.unitPreference!,
        selectedAmenities: newProfile.selectedAmenities || [],
        workoutSplit: newProfile.workoutSplit!,
        daysPerWeek: newProfile.daysPerWeek!,
        medicalConditions: newProfile.medicalConditions || [],
        referralCode: newProfile.referralCode!,
        subscriptionTier: 'free',
        healthSyncEnabled: newProfile.healthSyncEnabled || false,
        createdAt: newProfile.createdAt || new Date().toISOString(),
        workoutDuration: newProfile.workoutDuration || 60,
        targetWeight: newProfile.targetWeight || newProfile.weight,
        ...newProfile,
      };

      console.log('💾 USER CONTEXT: Saving profile directly to AsyncStorage...');
      
      const storageKey = getUserStorageKey(USER_PROFILE_KEY_PREFIX);
      const onboardingKey = getUserStorageKey(ONBOARDING_COMPLETED_KEY_PREFIX);
      
      try {
        await Promise.all([
          AsyncStorage.setItem(storageKey, JSON.stringify(fullProfile)),
          AsyncStorage.setItem(onboardingKey, 'true'),
        ]);
        console.log('✅ USER CONTEXT: Profile and onboarding flag saved');
      } catch (error) {
        console.error('❌ USER CONTEXT: Failed to save profile:', error);
        return;
      }
      const [savedProfile, savedOnboarding] = await Promise.all([
        AsyncStorage.getItem(storageKey),
        AsyncStorage.getItem(onboardingKey),
      ]);
      console.log('✅ Profile persisted:', !!savedProfile);
      console.log('✅ Onboarding flag persisted:', savedOnboarding);
      
      console.log('✅ USER CONTEXT: Profile saved to storage for user:', user.id);
      console.log('✅ USER CONTEXT: Onboarding completion flag saved:', onboardingKey);
      console.log('✅ USER CONTEXT: User will be recognized as onboarded on next login');
      
      const allFields = ONBOARDING_VERSIONS.flatMap(v => v.fields);
      const completion: OnboardingCompletion = {
        completedVersion: CURRENT_ONBOARDING_VERSION,
        completedFields: allFields,
        completedAt: new Date().toISOString(),
      };
      await saveOnboardingCompletion(user.id, completion);
      setOnboardingCompletion(completion);
      
      setProfile(fullProfile);
      setHasCompletedOnboarding(true);
      setNeedsOnboardingUpdate(false);
      setMissingOnboardingFields([]);
      console.log('✅ USER CONTEXT: All data saved and state updated');
      console.log('✅ USER CONTEXT: Onboarding complete for user:', user.id);
    } catch (error) {
      console.error('Error saving profile:', error);
    }
  }, [user, getUserStorageKey]);

  const updateProfile = useCallback(async (updates: Partial<UserProfile>) => {
    if (!profile || !user) return;
    
    let updatedProfile = { ...profile, ...updates };
    
    if (updates.unitPreference && updates.unitPreference !== profile.unitPreference) {
      console.log('🔄 Unit preference changed from', profile.unitPreference, 'to', updates.unitPreference);
      console.log('📊 Converting body stats...');
      
      const convertedStats = convertAllBodyStats(
        {
          weight: profile.weight,
          height: profile.height,
          targetWeight: profile.targetWeight,
        },
        profile.unitPreference,
        updates.unitPreference
      );
      
      updatedProfile = {
        ...updatedProfile,
        weight: convertedStats.weight,
        height: convertedStats.height,
        targetWeight: convertedStats.targetWeight,
      };
      
      console.log('✅ Converted weight:', profile.weight, '→', convertedStats.weight);
      console.log('✅ Converted height:', profile.height, '→', convertedStats.height);
      if (profile.targetWeight && convertedStats.targetWeight) {
        console.log('✅ Converted target weight:', profile.targetWeight, '→', convertedStats.targetWeight);
      }
    }
    
    const storageKey = getUserStorageKey(USER_PROFILE_KEY_PREFIX);
    await AsyncStorage.setItem(storageKey, JSON.stringify(updatedProfile));
    setProfile(updatedProfile);
    
    const completion = await getOnboardingCompletion(user.id);
    const status = checkOnboardingStatus(updatedProfile, completion);
    setHasCompletedOnboarding(status.isComplete);
    setNeedsOnboardingUpdate(status.needsUpdate);
    setMissingOnboardingFields(status.missingFields);
    
    console.log('Profile updated for user:', user.id);
  }, [profile, user, getUserStorageKey]);

  const getTodayLog = useCallback((): DailyLog => {
    const today = new Date().toISOString().split('T')[0];
    const existingLog = dailyLogs.find(log => log.date === today);
    
    if (existingLog) {
      return existingLog;
    }

    let baselineBurn = 0;
    if (profile) {
      const bodyFat = profile.bodyfat;
      const bmr = calculateBMRWithBodyFat(
        profile.weight,
        bodyFat,
        profile.height,
        profile.age,
        profile.gender,
        profile.unitPreference
      );
      const metabolismType = profile.metabolism;
      baselineBurn = calculateBaselineTDEE(bmr, profile.activityLevel, metabolismType);
    }

    return {
      date: today,
      meals: [],
      totalCalories: 0,
      totalProtein: 0,
      totalCarbs: 0,
      totalFats: 0,
      caloriesBurned: baselineBurn,
    };
  }, [dailyLogs, profile]);

  const addMeal = useCallback(async (meal: Meal) => {
    if (!user) return;
    
    const today = new Date().toISOString().split('T')[0];
    const existingLog = dailyLogs.find(log => log.date === today);
    const todayLog = existingLog || getTodayLog();
    
    const updatedMeals = [...todayLog.meals, meal];
    const updatedLog: DailyLog = {
      ...todayLog,
      date: today,
      meals: updatedMeals,
      totalCalories: updatedMeals.reduce((sum, m) => sum + m.calories, 0),
      totalProtein: updatedMeals.reduce((sum, m) => sum + m.protein, 0),
      totalCarbs: updatedMeals.reduce((sum, m) => sum + m.carbs, 0),
      totalFats: updatedMeals.reduce((sum, m) => sum + m.fats, 0),
    };
    
    const updatedLogs = dailyLogs.filter(log => log.date !== today);
    updatedLogs.push(updatedLog);
    
    try {
      const storageKey = getUserStorageKey(DAILY_LOGS_KEY_PREFIX);
      await AsyncStorage.setItem(storageKey, JSON.stringify(updatedLogs));
      setDailyLogs(updatedLogs);
    } catch (error) {
      console.error('Error saving meal:', error);
    }
  }, [user, dailyLogs, getTodayLog, getUserStorageKey]);

  const deleteMeal = useCallback(async (mealId: string) => {
    if (!user) return;
    
    const today = new Date().toISOString().split('T')[0];
    const existingLog = dailyLogs.find(log => log.date === today);
    const todayLog = existingLog || getTodayLog();
    
    const updatedMeals = todayLog.meals.filter(m => m.id !== mealId);
    const updatedLog: DailyLog = {
      ...todayLog,
      date: today,
      meals: updatedMeals,
      totalCalories: updatedMeals.reduce((sum, m) => sum + m.calories, 0),
      totalProtein: updatedMeals.reduce((sum, m) => sum + m.protein, 0),
      totalCarbs: updatedMeals.reduce((sum, m) => sum + m.carbs, 0),
      totalFats: updatedMeals.reduce((sum, m) => sum + m.fats, 0),
    };
    
    const updatedLogs = dailyLogs.filter(log => log.date !== today);
    if (updatedMeals.length > 0) {
      updatedLogs.push(updatedLog);
    }
    
    try {
      const storageKey = getUserStorageKey(DAILY_LOGS_KEY_PREFIX);
      await AsyncStorage.setItem(storageKey, JSON.stringify(updatedLogs));
      setDailyLogs(updatedLogs);
    } catch (error) {
      console.error('Error deleting meal:', error);
    }
  }, [user, dailyLogs, getTodayLog, getUserStorageKey]);

  const updateCaloriesBurned = useCallback(async (calories: number) => {
    if (!user) return;
    
    const today = new Date().toISOString().split('T')[0];
    const existingLog = dailyLogs.find(log => log.date === today);
    const todayLog = existingLog || getTodayLog();
    
    const updatedLog: DailyLog = {
      ...todayLog,
      caloriesBurned: calories,
    };
    
    const updatedLogs = dailyLogs.filter(log => log.date !== today);
    updatedLogs.push(updatedLog);
    
    try {
      const storageKey = getUserStorageKey(DAILY_LOGS_KEY_PREFIX);
      await AsyncStorage.setItem(storageKey, JSON.stringify(updatedLogs));
      setDailyLogs(updatedLogs);
    } catch (error) {
      console.error('Error updating calories burned:', error);
    }
  }, [user, dailyLogs, getTodayLog, getUserStorageKey]);

  const addProgressEntry = useCallback(async (entry: ProgressEntry) => {
    if (!user) return;
    
    const updatedProgress = [...progressEntries, entry];
    try {
      const storageKey = getUserStorageKey(PROGRESS_KEY_PREFIX);
      await AsyncStorage.setItem(storageKey, JSON.stringify(updatedProgress));
      setProgressEntries(updatedProgress);
      
      if (profile) {
        await updateProfile({ weight: entry.weight, bodyfat: entry.bodyfat });
      }
    } catch (error) {
      console.error('Error adding progress entry:', error);
    }
  }, [user, progressEntries, profile, updateProfile, getUserStorageKey]);

  const saveBodyfatGoal = useCallback(async (targetBodyfat: number) => {
    if (!user || !profile) return;
    
    const goal: BodyfatGoal = {
      targetBodyfat,
      setDate: new Date().toISOString(),
      currentBodyfat: profile.bodyfat || 0,
    };
    
    try {
      const storageKey = `@fitness_bodyfat_goal_${user.id}`;
      await AsyncStorage.setItem(storageKey, JSON.stringify(goal));
      setBodyfatGoal(goal);
      console.log('✅ Bodyfat goal saved:', goal);
    } catch (error) {
      console.error('Error saving bodyfat goal:', error);
    }
  }, [user, profile]);

  const loadBodyfatGoal = useCallback(async () => {
    if (!user) return;
    
    try {
      const storageKey = `@fitness_bodyfat_goal_${user.id}`;
      const data = await AsyncStorage.getItem(storageKey);
      if (data) {
        const parsed = JSON.parse(data);
        setBodyfatGoal(parsed);
      }
    } catch (error) {
      console.error('Error loading bodyfat goal:', error);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadBodyfatGoal();
    }
  }, [user?.id]);

  const isPro = useMemo(() => {
    if (profile?.subscriptionTier === 'pro') {
      if (profile.subscriptionExpiresAt) {
        return new Date(profile.subscriptionExpiresAt) > new Date();
      }
      return true;
    }
    return false;
  }, [profile]);

  const redeemReferralCode = useCallback(async (code: string) => {
    if (!user) return { success: false, message: 'User not logged in' };
    
    const REFERRALS_KEY = '@fitness_referrals';
    try {
      const referralsData = await AsyncStorage.getItem(REFERRALS_KEY);
      let referrals: Record<string, any> = {};
      if (referralsData && typeof referralsData === 'string' && referralsData.trim().length > 0) {
        if (!referralsData.startsWith('{')) {
          console.error('Invalid referrals data format, clearing...');
          await AsyncStorage.removeItem(REFERRALS_KEY);
        } else {
          try {
            const parsed = JSON.parse(referralsData);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
              referrals = parsed;
            }
          } catch (parseError) {
            console.error('Error parsing referrals data:', parseError, 'Data:', referralsData?.substring(0, 100));
            await AsyncStorage.removeItem(REFERRALS_KEY);
          }
        }
      }
      
      if (referrals[code]) {
        const oneWeekFromNow = new Date();
        oneWeekFromNow.setDate(oneWeekFromNow.getDate() + 7);
        
        if (profile) {
          await updateProfile({
            subscriptionTier: 'pro',
            subscriptionExpiresAt: oneWeekFromNow.toISOString(),
            proWeekGranted: true,
          });
        }
        
        return { success: true, message: 'Referral code redeemed! You got 1 week of Pro!' };
      }
      
      return { success: false, message: 'Invalid referral code' };
    } catch (error) {
      console.error('Error redeeming referral code:', error);
      return { success: false, message: 'Error redeeming code' };
    }
  }, [user, profile, updateProfile]);

  const registerReferralCode = useCallback(async (code: string) => {
    if (!user) return;
    
    const REFERRALS_KEY = '@fitness_referrals';
    try {
      const referralsData = await AsyncStorage.getItem(REFERRALS_KEY);
      let referrals: Record<string, any> = {};
      if (referralsData && typeof referralsData === 'string' && referralsData.trim().length > 0) {
        if (!referralsData.startsWith('{')) {
          console.error('Invalid referrals data format, clearing...');
          await AsyncStorage.removeItem(REFERRALS_KEY);
        } else {
          try {
            const parsed = JSON.parse(referralsData);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
              referrals = parsed;
            }
          } catch (parseError) {
            console.error('Error parsing referrals data:', parseError, 'Data:', referralsData?.substring(0, 100));
            await AsyncStorage.removeItem(REFERRALS_KEY);
          }
        }
      }
      referrals[code] = { createdAt: new Date().toISOString(), userId: profile?.id };
      await AsyncStorage.setItem(REFERRALS_KEY, JSON.stringify(referrals));
    } catch (error) {
      console.error('Error registering referral code:', error);
    }
  }, [user, profile]);

  useEffect(() => {
    if (profile?.referralCode) {
      registerReferralCode(profile.referralCode);
    }
  }, [profile?.referralCode, registerReferralCode]);

  const clearUserData = useCallback(async () => {
    if (!user) return;
    
    try {
      await AsyncStorage.removeItem(getUserStorageKey(USER_PROFILE_KEY_PREFIX));
      await AsyncStorage.removeItem(getUserStorageKey(DAILY_LOGS_KEY_PREFIX));
      await AsyncStorage.removeItem(getUserStorageKey(PROGRESS_KEY_PREFIX));
      await AsyncStorage.removeItem(getUserStorageKey(WEEKLY_SCHEDULE_KEY_PREFIX));
      await AsyncStorage.removeItem(getUserStorageKey(ONBOARDING_COMPLETED_KEY_PREFIX));
      setProfile(null);
      setDailyLogs([]);
      setProgressEntries([]);
      setWeeklySchedule({
        Sun: null,
        Mon: null,
        Tue: null,
        Wed: null,
        Thu: null,
        Fri: null,
        Sat: null,
      });
      setHasCompletedOnboarding(false);
      console.log('User data cleared for user:', user.id);
    } catch (error) {
      console.error('Error clearing user data:', error);
    }
  }, [user, getUserStorageKey]);

  return useMemo(() => ({
    profile,
    macros,
    dailyLogs,
    progressEntries,
    isLoading,
    hasCompletedOnboarding,
    needsOnboardingUpdate,
    missingOnboardingFields,
    onboardingCompletion,
    isPro,
    weeklySchedule,
    bodyfatGoal,
    saveProfile,
    updateProfile,
    getTodayLog,
    addMeal,
    deleteMeal,
    updateCaloriesBurned,
    addProgressEntry,
    redeemReferralCode,
    updateDaySchedule,
    saveWeeklySchedule,
    clearUserData,
    loadUserData,
    saveBodyfatGoal,
  }), [
    profile, 
    macros, 
    dailyLogs, 
    progressEntries,
    isLoading, 
    hasCompletedOnboarding,
    needsOnboardingUpdate,
    missingOnboardingFields,
    onboardingCompletion,
    isPro,
    weeklySchedule,
    bodyfatGoal,
    saveProfile, 
    updateProfile, 
    getTodayLog, 
    addMeal, 
    deleteMeal,
    updateCaloriesBurned,
    addProgressEntry,
    redeemReferralCode,
    updateDaySchedule,
    saveWeeklySchedule,
    clearUserData,
    loadUserData,
    saveBodyfatGoal,
  ]);
});
