import AsyncStorage from '@react-native-async-storage/async-storage';
import { PersistenceManager } from './persistenceManager';
import { UserProfile } from '@/types/user';

export interface UserDataSnapshot {
  profile: UserProfile | null;
  onboardingCompleted: boolean;
  dailyLogs: any[];
  progress: any[];
  weeklySchedule: any;
  dailyTracker: any;
  workoutLogs: any[];
  timestamp: string;
}

export interface DataRecoveryResult {
  success: boolean;
  recovered: string[];
  failed: string[];
  message: string;
}

export class UserDataManager {
  private static getUserKey(userId: string, keyType: string): string {
    return `@fitness_${keyType}_${userId}`;
  }

  static async saveUserProfile(userId: string, profile: UserProfile): Promise<boolean> {
    const key = this.getUserKey(userId, 'user_profile');
    return await PersistenceManager.saveWithBackup(key, profile, '3.0');
  }

  static async loadUserProfile(userId: string): Promise<{ profile: UserProfile | null; error?: string }> {
    const key = this.getUserKey(userId, 'user_profile');
    const result = await PersistenceManager.loadWithIntegrityCheck(key);
    
    if (!result.valid && result.error) {
      console.error(`⚠️ USER DATA: Profile load failed for ${userId}, attempting recovery...`);
      const recoveryResult = await PersistenceManager.restoreFromBackup(key);
      if (recoveryResult.success && recoveryResult.data) {
        return { profile: recoveryResult.data as UserProfile };
      }
      return { profile: null, error: result.error };
    }
    
    return { profile: result.data as UserProfile | null };
  }

  static async markOnboardingComplete(userId: string, complete: boolean = true): Promise<boolean> {
    const key = this.getUserKey(userId, 'onboarding_completed');
    const value = complete ? 'true' : 'false';
    
    try {
      await AsyncStorage.setItem(key, value);
      console.log(`✅ USER DATA: Onboarding marked as ${value} for user ${userId}`);
      return true;
    } catch (error) {
      console.error(`❌ USER DATA: Failed to mark onboarding for ${userId}:`, error);
      return false;
    }
  }

  static async isOnboardingComplete(userId: string): Promise<boolean> {
    const key = this.getUserKey(userId, 'onboarding_completed');
    try {
      const value = await AsyncStorage.getItem(key);
      return value === 'true';
    } catch (error) {
      console.error(`❌ USER DATA: Failed to check onboarding status for ${userId}:`, error);
      return false;
    }
  }

  static async createUserSnapshot(userId: string): Promise<UserDataSnapshot> {
    console.log(`📸 USER DATA: Creating snapshot for user ${userId}...`);
    
    const [profile, dailyLogs, progress, weeklySchedule, dailyTracker, workoutLogs, onboardingFlag] = await Promise.all([
      PersistenceManager.loadWithIntegrityCheck(this.getUserKey(userId, 'user_profile')),
      PersistenceManager.loadWithIntegrityCheck(this.getUserKey(userId, 'daily_logs')),
      PersistenceManager.loadWithIntegrityCheck(this.getUserKey(userId, 'progress')),
      PersistenceManager.loadWithIntegrityCheck(this.getUserKey(userId, 'weekly_schedule')),
      PersistenceManager.loadWithIntegrityCheck(this.getUserKey(userId, 'daily_tracker')),
      PersistenceManager.loadWithIntegrityCheck(this.getUserKey(userId, 'workout_logs')),
      AsyncStorage.getItem(this.getUserKey(userId, 'onboarding_completed')),
    ]);

    const snapshot: UserDataSnapshot = {
      profile: profile.data || null,
      onboardingCompleted: onboardingFlag === 'true',
      dailyLogs: dailyLogs.data || [],
      progress: progress.data || [],
      weeklySchedule: weeklySchedule.data || null,
      dailyTracker: dailyTracker.data || null,
      workoutLogs: workoutLogs.data || [],
      timestamp: new Date().toISOString(),
    };

    await PersistenceManager.saveWithBackup(
      `@fitness_snapshot_${userId}_${Date.now()}`,
      snapshot,
      '1.0'
    );

    console.log(`✅ USER DATA: Snapshot created for user ${userId}`);
    return snapshot;
  }

  static async verifyUserDataIntegrity(userId: string): Promise<{
    isValid: boolean;
    hasProfile: boolean;
    hasOnboardingFlag: boolean;
    missingData: string[];
    corruptedData: string[];
  }> {
    console.log(`🔍 USER DATA: Verifying data integrity for user ${userId}...`);

    const dataTypes = [
      'user_profile',
      'daily_logs',
      'progress',
      'weekly_schedule',
      'daily_tracker',
      'workout_logs',
    ];

    const missingData: string[] = [];
    const corruptedData: string[] = [];
    let hasProfile = false;
    let hasOnboardingFlag = false;

    for (const dataType of dataTypes) {
      const key = this.getUserKey(userId, dataType);
      const result = await PersistenceManager.loadWithIntegrityCheck(key);
      
      if (!result.data) {
        if (dataType === 'user_profile') {
          missingData.push(dataType);
        }
      } else {
        if (dataType === 'user_profile') {
          hasProfile = true;
        }
        if (!result.valid) {
          corruptedData.push(dataType);
        }
      }
    }

    const onboardingKey = this.getUserKey(userId, 'onboarding_completed');
    const onboardingValue = await AsyncStorage.getItem(onboardingKey);
    hasOnboardingFlag = onboardingValue === 'true';

    const isValid = hasProfile && hasOnboardingFlag && corruptedData.length === 0;

    console.log(`📊 USER DATA: Integrity check for ${userId}:`, {
      isValid,
      hasProfile,
      hasOnboardingFlag,
      missingData,
      corruptedData,
    });

    return {
      isValid,
      hasProfile,
      hasOnboardingFlag,
      missingData,
      corruptedData,
    };
  }

  static async recoverUserData(userId: string): Promise<DataRecoveryResult> {
    const profileKey = this.getUserKey(userId, 'user_profile');
    const onboardingKey = this.getUserKey(userId, 'onboarding_completed');

    const recovered: string[] = [];
    const failed: string[] = [];

    try {
      const [profileData, onboardingData] = await Promise.all([
        AsyncStorage.getItem(profileKey),
        AsyncStorage.getItem(onboardingKey)
      ]);

      if (profileData) {
        try {
          JSON.parse(profileData);
          recovered.push('user_profile');
        } catch {
          failed.push('user_profile');
        }
      } else {
        failed.push('user_profile');
      }

      if (onboardingData === 'true') {
        recovered.push('onboarding_completed');
      } else {
        failed.push('onboarding_completed');
      }
    } catch (error) {
      console.error('❌ USER DATA: Recovery check failed:', error);
      failed.push('user_profile', 'onboarding_completed');
    }

    const success = recovered.includes('user_profile') && recovered.includes('onboarding_completed');
    
    return {
      success,
      recovered,
      failed,
      message: success ? 'Data verified' : 'Critical data missing',
    };
  }

  static async fullUserDataSave(userId: string, data: {
    profile?: UserProfile;
    onboardingComplete?: boolean;
    dailyLogs?: any[];
    progress?: any[];
    weeklySchedule?: any;
    dailyTracker?: any;
    workoutLogs?: any[];
  }): Promise<boolean> {
    console.log(`💾 USER DATA: Performing full save for user ${userId}...`);

    try {
      const promises: Promise<any>[] = [];

      if (data.profile) {
        promises.push(this.saveUserProfile(userId, data.profile));
      }

      if (data.onboardingComplete !== undefined) {
        promises.push(this.markOnboardingComplete(userId, data.onboardingComplete));
      }

      if (data.dailyLogs) {
        promises.push(PersistenceManager.saveWithBackup(
          this.getUserKey(userId, 'daily_logs'),
          data.dailyLogs,
          '3.0'
        ));
      }

      if (data.progress) {
        promises.push(PersistenceManager.saveWithBackup(
          this.getUserKey(userId, 'progress'),
          data.progress,
          '3.0'
        ));
      }

      if (data.weeklySchedule) {
        promises.push(PersistenceManager.saveWithBackup(
          this.getUserKey(userId, 'weekly_schedule'),
          data.weeklySchedule,
          '3.0'
        ));
      }

      if (data.dailyTracker) {
        promises.push(PersistenceManager.saveWithBackup(
          this.getUserKey(userId, 'daily_tracker'),
          data.dailyTracker,
          '3.0'
        ));
      }

      if (data.workoutLogs) {
        promises.push(PersistenceManager.saveWithBackup(
          this.getUserKey(userId, 'workout_logs'),
          data.workoutLogs,
          '3.0'
        ));
      }

      await Promise.all(promises);

      console.log(`✅ USER DATA: Full save completed for user ${userId}`);
      return true;
    } catch (error) {
      console.error(`❌ USER DATA: Full save failed for user ${userId}:`, error);
      return false;
    }
  }

  static async clearAllUserData(userId: string, createBackup: boolean = true): Promise<boolean> {
    console.log(`🗑️ USER DATA: Clearing all data for user ${userId}...`);

    if (createBackup) {
      await this.createUserSnapshot(userId);
    }

    const dataTypes = [
      'user_profile',
      'onboarding_completed',
      'daily_logs',
      'progress',
      'weekly_schedule',
      'daily_tracker',
      'workout_logs',
    ];

    try {
      const promises = dataTypes.map(dataType => {
        const key = this.getUserKey(userId, dataType);
        return createBackup
          ? PersistenceManager.clearWithBackup(key)
          : AsyncStorage.removeItem(key);
      });

      await Promise.all(promises);

      console.log(`✅ USER DATA: All data cleared for user ${userId}`);
      return true;
    } catch (error) {
      console.error(`❌ USER DATA: Failed to clear data for user ${userId}:`, error);
      return false;
    }
  }

  static async ensureDataConsistency(userId: string): Promise<{
    consistent: boolean;
    fixes: string[];
    errors: string[];
  }> {
    console.log(`🔧 USER DATA: Ensuring data consistency for user ${userId}...`);

    const fixes: string[] = [];
    const errors: string[] = [];

    try {
      const profileResult = await this.loadUserProfile(userId);
      const onboardingComplete = await this.isOnboardingComplete(userId);

      if (profileResult.profile && !onboardingComplete) {
        console.log(`🔧 USER DATA: Profile exists but onboarding flag missing, fixing...`);
        await this.markOnboardingComplete(userId, true);
        fixes.push('Set missing onboarding flag');
      }

      if (!profileResult.profile && onboardingComplete) {
        console.log(`🔧 USER DATA: Onboarding flag set but profile missing, clearing flag...`);
        await this.markOnboardingComplete(userId, false);
        fixes.push('Cleared invalid onboarding flag');
      }

      const integrity = await this.verifyUserDataIntegrity(userId);
      
      if (integrity.corruptedData.length > 0) {
        console.log(`🔧 USER DATA: Found corrupted data, attempting recovery...`);
        const recovery = await this.recoverUserData(userId);
        if (recovery.success) {
          fixes.push(`Recovered: ${recovery.recovered.join(', ')}`);
        } else {
          errors.push(`Failed to recover: ${recovery.failed.join(', ')}`);
        }
      }

      console.log(`✅ USER DATA: Consistency check completed for ${userId}`);
      return {
        consistent: errors.length === 0,
        fixes,
        errors,
      };
    } catch (error) {
      console.error(`❌ USER DATA: Consistency check failed for ${userId}:`, error);
      return {
        consistent: false,
        fixes,
        errors: [String(error)],
      };
    }
  }
}
