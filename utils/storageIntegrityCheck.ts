import AsyncStorage from '@react-native-async-storage/async-storage';

export interface IntegrityCheckResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  corruptedKeys: string[];
  missingKeys: string[];
  timestamp: string;
}

export interface StorageHealthReport {
  status: 'healthy' | 'warning' | 'corrupted';
  message: string;
  details: IntegrityCheckResult;
  requiresAction: boolean;
  actionType?: 'repair' | 'logout' | 'none';
}

const CRITICAL_KEYS = [
  '@fitness_auth_token',
  '@fitness_auth',
  '@fitness_accounts',
  '@fitness_storage_version',
];

const USER_SPECIFIC_KEYS = (userId: string) => [
  `@fitness_user_profile_${userId}`,
  `@fitness_onboarding_completed_${userId}`,
];

const OPTIONAL_KEYS = [
  '@fitness_guest_sessions',
  '@fitness_referral_state',
  '@fitness_username_reservations',
  '@fitness_referral_claimed',
  '@fitness_dev_restart_marker',
  '@fitness_reset_v1_completed',
  '@fitness_onboarding_restart_message',
];

export async function performIntegrityCheck(userId?: string): Promise<IntegrityCheckResult> {
  console.log('🔍 [INTEGRITY] Starting AsyncStorage integrity check...');
  
  const errors: string[] = [];
  const warnings: string[] = [];
  const corruptedKeys: string[] = [];
  const missingKeys: string[] = [];

  try {
    const authToken = await AsyncStorage.getItem('@fitness_auth_token');
    if (!authToken) {
      warnings.push('No auth token found - user not logged in');
    } else {
      try {
        const parsed = JSON.parse(authToken);
        if (!parsed.userId || !parsed.token || !parsed.expiresAt) {
          errors.push('Auth token missing required fields');
          corruptedKeys.push('@fitness_auth_token');
        }
        
        const expiryDate = new Date(parsed.expiresAt);
        if (expiryDate <= new Date()) {
          warnings.push('Auth token has expired');
        }
      } catch (parseError) {
        errors.push('Auth token is corrupted (invalid JSON)');
        corruptedKeys.push('@fitness_auth_token');
      }
    }

    const authUser = await AsyncStorage.getItem('@fitness_auth');
    if (authToken && !authUser) {
      errors.push('Auth token exists but user data is missing');
      missingKeys.push('@fitness_auth');
    } else if (authUser) {
      try {
        const parsed = JSON.parse(authUser);
        if (!parsed.id || !parsed.provider || typeof parsed.isGuest !== 'boolean') {
          errors.push('Auth user data is incomplete');
          corruptedKeys.push('@fitness_auth');
        }
      } catch (parseError) {
        errors.push('Auth user data is corrupted (invalid JSON)');
        corruptedKeys.push('@fitness_auth');
      }
    }

    const storageVersion = await AsyncStorage.getItem('@fitness_storage_version');
    if (!storageVersion) {
      warnings.push('Storage version not set - may need initialization');
    }

    const accounts = await AsyncStorage.getItem('@fitness_accounts');
    if (accounts) {
      try {
        const parsed = JSON.parse(accounts);
        if (!Array.isArray(parsed)) {
          errors.push('Accounts data is not an array');
          corruptedKeys.push('@fitness_accounts');
        }
      } catch (parseError) {
        errors.push('Accounts data is corrupted (invalid JSON)');
        corruptedKeys.push('@fitness_accounts');
      }
    }

    if (userId) {
      console.log(`🔍 [INTEGRITY] Checking user-specific data for userId: ${userId}`);
      
      const userProfile = await AsyncStorage.getItem(`@fitness_user_profile_${userId}`);
      const onboardingCompleted = await AsyncStorage.getItem(`@fitness_onboarding_completed_${userId}`);
      
      if (authToken && !userProfile) {
        warnings.push('User authenticated but profile data is missing');
        missingKeys.push(`@fitness_user_profile_${userId}`);
      } else if (userProfile) {
        try {
          const parsed = JSON.parse(userProfile);
          const requiredFields = ['id', 'age', 'gender', 'weight', 'height', 'goals', 'activityLevel'];
          const missing = requiredFields.filter(field => !(field in parsed));
          if (missing.length > 0) {
            warnings.push(`User profile missing fields: ${missing.join(', ')}`);
          }
        } catch (parseError) {
          errors.push('User profile data is corrupted (invalid JSON)');
          corruptedKeys.push(`@fitness_user_profile_${userId}`);
        }
      }
      
      if (authToken && onboardingCompleted !== 'true' && onboardingCompleted !== 'false' && onboardingCompleted !== null) {
        warnings.push('Onboarding completion flag has invalid value');
      }
    }

    const allKeys = await AsyncStorage.getAllKeys();
    console.log(`📦 [INTEGRITY] Total AsyncStorage keys: ${allKeys.length}`);
    
    const orphanedKeys = allKeys.filter(key => {
      if (key.startsWith('@fitness_user_profile_') || 
          key.startsWith('@fitness_onboarding_completed_') ||
          key.startsWith('@fitness_daily_logs_') ||
          key.startsWith('@fitness_progress_') ||
          key.startsWith('@fitness_weekly_schedule_') ||
          key.startsWith('@fitness_daily_tracker_') ||
          key.startsWith('@fitness_workout_logs_')) {
        const extractedUserId = key.split('_').pop();
        return extractedUserId && extractedUserId !== userId;
      }
      return false;
    });
    
    if (orphanedKeys.length > 0) {
      warnings.push(`Found ${orphanedKeys.length} orphaned user data keys from other sessions`);
    }

    const isValid = errors.length === 0;

    console.log(`✅ [INTEGRITY] Check complete: ${isValid ? 'VALID' : 'INVALID'}`);
    console.log(`📊 [INTEGRITY] Errors: ${errors.length}, Warnings: ${warnings.length}`);

    return {
      isValid,
      errors,
      warnings,
      corruptedKeys,
      missingKeys,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('❌ [INTEGRITY] Critical error during integrity check:', error);
    return {
      isValid: false,
      errors: ['Critical error during integrity check'],
      warnings: [],
      corruptedKeys: [],
      missingKeys: [],
      timestamp: new Date().toISOString(),
    };
  }
}

export async function generateHealthReport(userId?: string): Promise<StorageHealthReport> {
  const integrityResult = await performIntegrityCheck(userId);
  
  if (!integrityResult.isValid && integrityResult.corruptedKeys.length > 0) {
    const hasCriticalCorruption = integrityResult.corruptedKeys.some(key => 
      CRITICAL_KEYS.includes(key)
    );
    
    if (hasCriticalCorruption) {
      return {
        status: 'corrupted',
        message: 'Critical data corruption detected. Please log out and log back in.',
        details: integrityResult,
        requiresAction: true,
        actionType: 'logout',
      };
    } else {
      return {
        status: 'corrupted',
        message: 'Some data is corrupted but can be repaired automatically.',
        details: integrityResult,
        requiresAction: true,
        actionType: 'repair',
      };
    }
  }
  
  if (integrityResult.warnings.length > 0) {
    return {
      status: 'warning',
      message: 'Minor issues detected. Your data is safe but may need attention.',
      details: integrityResult,
      requiresAction: false,
      actionType: 'none',
    };
  }
  
  return {
    status: 'healthy',
    message: 'All data integrity checks passed.',
    details: integrityResult,
    requiresAction: false,
    actionType: 'none',
  };
}

export async function attemptAutoRepair(corruptedKeys: string[]): Promise<boolean> {
  console.log('🔧 [REPAIR] Attempting automatic repair...');
  
  try {
    for (const key of corruptedKeys) {
      if (CRITICAL_KEYS.includes(key)) {
        console.log(`❌ [REPAIR] Cannot auto-repair critical key: ${key}`);
        return false;
      }
      
      console.log(`🗑️ [REPAIR] Removing corrupted key: ${key}`);
      await AsyncStorage.removeItem(key);
    }
    
    console.log('✅ [REPAIR] Auto-repair completed successfully');
    return true;
  } catch (error) {
    console.error('❌ [REPAIR] Auto-repair failed:', error);
    return false;
  }
}

export async function clearCorruptedData(): Promise<void> {
  console.log('🧹 [CLEANUP] Clearing all corrupted and non-essential data...');
  
  try {
    const allKeys = await AsyncStorage.getAllKeys();
    const keysToRemove = allKeys.filter(key => !CRITICAL_KEYS.includes(key));
    
    await AsyncStorage.multiRemove(keysToRemove);
    console.log(`✅ [CLEANUP] Removed ${keysToRemove.length} keys`);
  } catch (error) {
    console.error('❌ [CLEANUP] Error clearing corrupted data:', error);
  }
}

export async function logStorageState(): Promise<void> {
  console.log('📋 [STORAGE STATE] Logging current AsyncStorage state...');
  
  try {
    const allKeys = await AsyncStorage.getAllKeys();
    const allData: Record<string, string | null> = {};
    
    for (const key of allKeys) {
      const value = await AsyncStorage.getItem(key);
      
      if (key.includes('token') || key.includes('password')) {
        allData[key] = value ? '[REDACTED]' : null;
      } else {
        allData[key] = value;
      }
    }
    
    console.log('📦 [STORAGE STATE] Current keys:', allKeys);
    console.log('📄 [STORAGE STATE] Data:', JSON.stringify(allData, null, 2));
  } catch (error) {
    console.error('❌ [STORAGE STATE] Error logging storage state:', error);
  }
}
