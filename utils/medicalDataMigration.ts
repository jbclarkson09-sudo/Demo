import AsyncStorage from '@react-native-async-storage/async-storage';
import { MedicalCondition, InjuryArea } from '@/types/user';

export interface MedicalDataBackup {
  medicalConditions: MedicalCondition[];
  injuries?: InjuryArea[];
  removedAt: string;
  reason: string;
}

export async function backupMedicalData(
  userId: string,
  medicalConditions: MedicalCondition[],
  injuries?: InjuryArea[]
): Promise<boolean> {
  try {
    if (medicalConditions.length === 0 && (!injuries || injuries.length === 0)) {
      console.log('No medical data to backup for user:', userId);
      return true;
    }

    const backup: MedicalDataBackup = {
      medicalConditions,
      injuries,
      removedAt: new Date().toISOString(),
      reason: 'Medical/injury correlation feature removed - data preserved for legal compliance',
    };

    const backupKey = `@fitness_medical_backup_${userId}`;
    await AsyncStorage.setItem(backupKey, JSON.stringify(backup));
    
    console.log('✅ Medical data backed up for user:', userId);
    console.log('   Conditions:', medicalConditions.length);
    console.log('   Injuries:', injuries?.length || 0);
    
    return true;
  } catch (error) {
    console.error('❌ Error backing up medical data:', error);
    return false;
  }
}

export async function getMedicalDataBackup(userId: string): Promise<MedicalDataBackup | null> {
  try {
    const backupKey = `@fitness_medical_backup_${userId}`;
    const backupData = await AsyncStorage.getItem(backupKey);
    
    if (!backupData) {
      return null;
    }

    return JSON.parse(backupData);
  } catch (error) {
    console.error('Error retrieving medical data backup:', error);
    return null;
  }
}

export async function clearMedicalDataFromProfile(userId: string): Promise<boolean> {
  try {
    const profileKey = `@fitness_user_profile_${userId}`;
    const profileData = await AsyncStorage.getItem(profileKey);
    
    if (!profileData) {
      console.log('No profile found for user:', userId);
      return false;
    }

    const profile = JSON.parse(profileData);
    
    const hashedConditions = profile.medicalConditions || [];
    const injuries = profile.injuries || [];
    
    if (hashedConditions.length > 0 || injuries.length > 0) {
      await backupMedicalData(userId, hashedConditions, injuries);
    }
    
    delete profile.medicalConditions;
    delete profile.injuries;
    
    await AsyncStorage.setItem(profileKey, JSON.stringify(profile));
    console.log('✅ Medical data removed from profile for user:', userId);
    
    return true;
  } catch (error) {
    console.error('❌ Error clearing medical data from profile:', error);
    return false;
  }
}
