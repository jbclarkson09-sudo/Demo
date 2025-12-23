import AsyncStorage from '@react-native-async-storage/async-storage';

export interface StorageMetadata {
  version: string;
  lastUpdated: string;
  checksum?: string;
}

export interface BackupEntry {
  key: string;
  data: string;
  timestamp: string;
  metadata: StorageMetadata;
}

const BACKUP_KEY_PREFIX = '@fitness_backup_';
const METADATA_KEY_SUFFIX = '_metadata';
const INTEGRITY_CHECK_KEY = '@fitness_integrity_check';

export class PersistenceManager {
  private static async calculateChecksum(data: string): Promise<string> {
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  }

  static async saveWithBackup(key: string, data: any, version: string = '1.0'): Promise<boolean> {
    try {
      const dataString = JSON.stringify(data);
      const checksum = await this.calculateChecksum(dataString);
      
      const metadata: StorageMetadata = {
        version,
        lastUpdated: new Date().toISOString(),
        checksum,
      };

      const backupKey = `${BACKUP_KEY_PREFIX}${key}`;
      const metadataKey = `${key}${METADATA_KEY_SUFFIX}`;

      const existingData = await AsyncStorage.getItem(key);
      if (existingData) {
        const existingMetadata = await AsyncStorage.getItem(metadataKey);
        const backup: BackupEntry = {
          key,
          data: existingData,
          timestamp: new Date().toISOString(),
          metadata: existingMetadata ? JSON.parse(existingMetadata) : { version: '1.0', lastUpdated: new Date().toISOString() },
        };
        await AsyncStorage.setItem(backupKey, JSON.stringify(backup));
      }

      await AsyncStorage.multiSet([
        [key, dataString],
        [metadataKey, JSON.stringify(metadata)],
      ]);

      console.log(`✅ PERSISTENCE: Data saved with backup - ${key}`);
      return true;
    } catch (error) {
      console.error(`❌ PERSISTENCE: Failed to save ${key}:`, error);
      return false;
    }
  }

  static async loadWithIntegrityCheck(key: string): Promise<{ data: any; valid: boolean; error?: string }> {
    try {
      const data = await AsyncStorage.getItem(key);

      if (!data) {
        return { data: null, valid: false, error: 'No data found' };
      }

      if (!data.trim().startsWith('{') && !data.trim().startsWith('[')) {
        console.error(`❌ PERSISTENCE: Invalid data format for ${key}`);
        return { data: null, valid: false, error: 'Invalid data format' };
      }

      let parsedData: any;
      try {
        parsedData = JSON.parse(data);
      } catch (parseError) {
        console.error(`❌ PERSISTENCE: Failed to parse ${key}:`, parseError);
        return { data: null, valid: false, error: 'Parse error' };
      }

      return { data: parsedData, valid: true };
    } catch (error) {
      console.error(`❌ PERSISTENCE: Failed to load ${key}:`, error);
      return { data: null, valid: false, error: String(error) };
    }
  }

  static async restoreFromBackup(key: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const backupKey = `${BACKUP_KEY_PREFIX}${key}`;
      const backupString = await AsyncStorage.getItem(backupKey);

      if (!backupString) {
        return { success: false, error: 'No backup found' };
      }

      const backup: BackupEntry = JSON.parse(backupString);
      
      await AsyncStorage.multiSet([
        [key, backup.data],
        [`${key}${METADATA_KEY_SUFFIX}`, JSON.stringify(backup.metadata)],
      ]);

      const parsedData = JSON.parse(backup.data);

      console.log(`✅ PERSISTENCE: Restored from backup - ${key}`);
      return { success: true, data: parsedData };
    } catch (error) {
      console.error(`❌ PERSISTENCE: Failed to restore backup for ${key}:`, error);
      return { success: false, error: String(error) };
    }
  }

  static async clearWithBackup(key: string): Promise<boolean> {
    try {
      const existingData = await AsyncStorage.getItem(key);
      const existingMetadata = await AsyncStorage.getItem(`${key}${METADATA_KEY_SUFFIX}`);

      if (existingData) {
        const backupKey = `${BACKUP_KEY_PREFIX}${key}_cleared_${Date.now()}`;
        const backup: BackupEntry = {
          key,
          data: existingData,
          timestamp: new Date().toISOString(),
          metadata: existingMetadata ? JSON.parse(existingMetadata) : { version: '1.0', lastUpdated: new Date().toISOString() },
        };
        await AsyncStorage.setItem(backupKey, JSON.stringify(backup));
      }

      await AsyncStorage.multiRemove([
        key,
        `${key}${METADATA_KEY_SUFFIX}`,
      ]);

      console.log(`✅ PERSISTENCE: Data cleared with backup - ${key}`);
      return true;
    } catch (error) {
      console.error(`❌ PERSISTENCE: Failed to clear ${key}:`, error);
      return false;
    }
  }

  static async performIntegrityCheck(): Promise<{
    healthy: boolean;
    issues: string[];
    details: Record<string, { valid: boolean; error?: string }>;
  }> {
    console.log('🔍 PERSISTENCE: Starting integrity check...');
    
    const issues: string[] = [];
    const details: Record<string, { valid: boolean; error?: string }> = {};

    try {
      const allKeys = await AsyncStorage.getAllKeys();
      const dataKeys = allKeys.filter(key => 
        !key.includes('_metadata') && 
        !key.includes('_backup_') &&
        (key.includes('@fitness_user_profile_') || 
         key.includes('@fitness_onboarding_completed_') ||
         key.includes('@fitness_daily_logs_') ||
         key.includes('@fitness_progress_') ||
         key.includes('@fitness_weekly_schedule_'))
      );

      for (const key of dataKeys) {
        const result = await this.loadWithIntegrityCheck(key);
        details[key] = { valid: result.valid, error: result.error };
        
        if (!result.valid) {
          issues.push(`${key}: ${result.error || 'Unknown error'}`);
          
          console.log(`⚠️ PERSISTENCE: Attempting to restore ${key} from backup...`);
          const restoreResult = await this.restoreFromBackup(key);
          if (restoreResult.success) {
            console.log(`✅ PERSISTENCE: Successfully restored ${key} from backup`);
            issues[issues.length - 1] += ' (RESTORED FROM BACKUP)';
            details[key].valid = true;
          } else {
            console.error(`❌ PERSISTENCE: Could not restore ${key} from backup`);
            issues[issues.length - 1] += ' (BACKUP RESTORATION FAILED)';
          }
        }
      }

      const checkResult = {
        healthy: issues.length === 0,
        issues,
        details,
      };

      await AsyncStorage.setItem(INTEGRITY_CHECK_KEY, JSON.stringify({
        timestamp: new Date().toISOString(),
        result: checkResult,
      }));

      console.log(`✅ PERSISTENCE: Integrity check complete - ${issues.length} issues found`);
      return checkResult;
    } catch (error) {
      console.error('❌ PERSISTENCE: Integrity check failed:', error);
      return {
        healthy: false,
        issues: [`Critical error during integrity check: ${error}`],
        details: {},
      };
    }
  }

  static async getLastIntegrityCheck(): Promise<{ timestamp: string; result: any } | null> {
    try {
      const data = await AsyncStorage.getItem(INTEGRITY_CHECK_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('❌ PERSISTENCE: Failed to get last integrity check:', error);
      return null;
    }
  }

  static async atomicUpdate(keys: string[], updater: (currentData: Record<string, any>) => Record<string, any>): Promise<boolean> {
    try {
      const currentData: Record<string, any> = {};
      
      for (const key of keys) {
        const result = await this.loadWithIntegrityCheck(key);
        if (result.valid && result.data) {
          currentData[key] = result.data;
        }
      }

      const updatedData = updater(currentData);

      for (const key of keys) {
        if (updatedData[key]) {
          await this.saveWithBackup(key, updatedData[key]);
        }
      }

      console.log('✅ PERSISTENCE: Atomic update completed');
      return true;
    } catch (error) {
      console.error('❌ PERSISTENCE: Atomic update failed:', error);
      return false;
    }
  }
}
