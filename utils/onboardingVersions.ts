import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile } from '@/types/user';

export const CURRENT_ONBOARDING_VERSION = 2;

export interface OnboardingVersion {
  version: number;
  fields: string[];
  description: string;
}

export const ONBOARDING_VERSIONS: OnboardingVersion[] = [
  {
    version: 1,
    fields: [
      'goals',
      'age',
      'gender',
      'weight',
      'height',
      'unitPreference',
      'bodyfat',
      'dailyActivityLevel',
      'activityLevel',
      'metabolism',
      'medicalConditions',
      'favoriteLift',
      'equipment',
      'experienceLevel',
      'workoutComplexity',
      'workoutSplit',
      'daysPerWeek',
    ],
    description: 'Initial onboarding questionnaire',
  },
  {
    version: 2,
    fields: ['injuries'],
    description: 'Added injury tracking and limitations',
  },
];

export interface OnboardingCompletion {
  completedVersion: number;
  completedFields: string[];
  completedAt: string;
  needsUpdate?: boolean;
  missingFields?: string[];
}

export async function getOnboardingCompletion(userId: string): Promise<OnboardingCompletion | null> {
  try {
    const key = `@fitness_onboarding_completion_${userId}`;
    const data = await AsyncStorage.getItem(key);
    if (data) {
      return JSON.parse(data);
    }
    return null;
  } catch (error) {
    console.error('Error getting onboarding completion:', error);
    return null;
  }
}

export async function saveOnboardingCompletion(
  userId: string,
  completion: OnboardingCompletion
): Promise<void> {
  try {
    const key = `@fitness_onboarding_completion_${userId}`;
    await AsyncStorage.setItem(key, JSON.stringify(completion));
  } catch (error) {
    console.error('Error saving onboarding completion:', error);
  }
}

export function checkOnboardingStatus(
  profile: UserProfile | null,
  completion: OnboardingCompletion | null
): {
  isComplete: boolean;
  needsUpdate: boolean;
  missingFields: string[];
  nextVersion: number | null;
} {
  if (!profile || !completion) {
    return {
      isComplete: false,
      needsUpdate: false,
      missingFields: [],
      nextVersion: null,
    };
  }

  const currentVersion = completion.completedVersion || 0;

  if (currentVersion < CURRENT_ONBOARDING_VERSION) {
    const missingFields: string[] = [];
    
    for (let v = currentVersion + 1; v <= CURRENT_ONBOARDING_VERSION; v++) {
      const versionDef = ONBOARDING_VERSIONS.find(ver => ver.version === v);
      if (versionDef) {
        versionDef.fields.forEach(field => {
          if (!completion.completedFields.includes(field)) {
            missingFields.push(field);
          }
        });
      }
    }

    return {
      isComplete: false,
      needsUpdate: true,
      missingFields,
      nextVersion: currentVersion + 1,
    };
  }

  return {
    isComplete: true,
    needsUpdate: false,
    missingFields: [],
    nextVersion: null,
  };
}

export function getMissingFieldsForVersion(version: number): string[] {
  const versionDef = ONBOARDING_VERSIONS.find(v => v.version === version);
  return versionDef ? versionDef.fields : [];
}

export function getVersionDescription(version: number): string {
  const versionDef = ONBOARDING_VERSIONS.find(v => v.version === version);
  return versionDef ? versionDef.description : 'Unknown version';
}

export async function migrateOnboardingData(userId: string, profile: UserProfile): Promise<void> {
  const oldKey = `@fitness_onboarding_completed_${userId}`;
  const oldData = await AsyncStorage.getItem(oldKey);
  
  if (oldData === 'true') {
    const completion: OnboardingCompletion = {
      completedVersion: 1,
      completedFields: ONBOARDING_VERSIONS[0].fields,
      completedAt: profile.createdAt || new Date().toISOString(),
    };
    
    await saveOnboardingCompletion(userId, completion);
    console.log('Migrated old onboarding data to versioned system');
  }
}

export function getStepsForIncompleteOnboarding(missingFields: string[]): {
  stepName: string;
  fields: string[];
}[] {
  const steps: { stepName: string; fields: string[] }[] = [];

  if (missingFields.includes('injuries')) {
    steps.push({
      stepName: 'Injuries',
      fields: ['injuries'],
    });
  }

  return steps;
}
