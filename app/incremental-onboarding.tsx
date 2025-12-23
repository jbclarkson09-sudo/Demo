import { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ChevronRight, ChevronLeft, Check, Info, LogOut } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useUser } from '@/contexts/UserContext';
import { useAuth } from '@/contexts/AuthContext';
import { InjuryArea } from '@/types/user';
import { 
  saveOnboardingCompletion, 
  getOnboardingCompletion,
  CURRENT_ONBOARDING_VERSION,
  ONBOARDING_VERSIONS 
} from '@/utils/onboardingVersions';

const INJURY_AREAS = [
  { value: 'shoulder' as const, label: 'Shoulder' },
  { value: 'lower_back' as const, label: 'Lower Back' },
  { value: 'knee' as const, label: 'Knee' },
  { value: 'wrist' as const, label: 'Wrist' },
  { value: 'elbow' as const, label: 'Elbow' },
  { value: 'hip' as const, label: 'Hip' },
  { value: 'neck' as const, label: 'Neck' },
  { value: 'ankle' as const, label: 'Ankle' },
  { value: 'other' as const, label: 'Other' },
];

export default function IncrementalOnboardingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { profile, updateProfile } = useUser();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  
  const missingFields = params.missingFields 
    ? (typeof params.missingFields === 'string' 
        ? params.missingFields.split(',') 
        : params.missingFields)
    : [];

  const [injuries, setInjuries] = useState<InjuryArea[]>(profile?.injuries || []);
  const [showInjuries, setShowInjuries] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [renderCount, setRenderCount] = useState(0);
  const [devButtonPresses, setDevButtonPresses] = useState(0);
  const devPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setRenderCount(prev => prev + 1);
    if (renderCount > 5) {
      console.error('⚠️ Infinite render loop detected in incremental-onboarding');
      router.replace('/(tabs)');
    }
  }, [router]);

  const steps = missingFields.filter(field => field === 'injuries');

  const handleDevButtonPress = () => {
    setDevButtonPresses(prev => prev + 1);
    
    if (devPressTimerRef.current) {
      clearTimeout(devPressTimerRef.current);
    }
    
    devPressTimerRef.current = setTimeout(() => {
      setDevButtonPresses(0);
    }, 3000);
    
    if (devButtonPresses + 1 >= 3) {
      Alert.alert(
        'Developer Redirect',
        'Return to Login screen and clear all onboarding progress?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => setDevButtonPresses(0),
          },
          {
            text: 'Return to Login',
            style: 'destructive',
            onPress: async () => {
              try {
                console.log('🔧 Developer redirect: Clearing session and returning to login');
                
                await AsyncStorage.multiRemove([
                  '@fitness_auth',
                  '@fitness_auth_token',
                  '@fitness_referral_state',
                ]);
                
                Alert.alert('Developer Redirect', 'Returned to Login screen.');
                
                setTimeout(() => {
                  router.replace('/welcome');
                }, 200);
              } catch (error) {
                console.error('❌ Error during developer redirect:', error);
                Alert.alert('Error', 'Failed to redirect. Please restart the app.');
              }
            },
          },
        ],
      );
      setDevButtonPresses(0);
    }
  };

  const toggleInjuryArea = (area: InjuryArea['area']) => {
    const existing = injuries.find(inj => inj.area === area);
    if (existing) {
      setInjuries(injuries.filter(inj => inj.area !== area));
    } else {
      setInjuries([
        ...injuries,
        {
          id: Date.now().toString(),
          area,
          severity: 'moderate',
        },
      ]);
    }
  };

  const updateInjurySeverity = (area: InjuryArea['area'], severity: InjuryArea['severity']) => {
    setInjuries(
      injuries.map(inj => (inj.area === area ? { ...inj, severity } : inj))
    );
  };

  const handleNext = async () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      await handleComplete();
    }
  };

  const handleComplete = async () => {
    if (!user || !profile) {
      Alert.alert('Error', 'No user profile found');
      return;
    }

    try {
      await updateProfile({ injuries });

      const completion = await getOnboardingCompletion(user.id);
      const allCompletedFields = [
        ...(completion?.completedFields || []),
        ...steps,
      ];

      await saveOnboardingCompletion(user.id, {
        completedVersion: CURRENT_ONBOARDING_VERSION,
        completedFields: allCompletedFields,
        completedAt: new Date().toISOString(),
      });

      console.log('✅ Incremental onboarding completed');
      
      if (Platform.OS === 'web') {
        Alert.alert('Success', 'Onboarding update saved.');
      }
      
      setTimeout(() => {
        router.replace('/(tabs)');
      }, 100);
    } catch (error) {
      console.error('Error completing incremental onboarding:', error);
      Alert.alert('Error', 'Failed to save your information');
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const currentVersionDef = ONBOARDING_VERSIONS.find(
    v => v.fields.some(f => missingFields.includes(f))
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#8B5CF6', '#3B82F6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 20 }]}
      >
        <View style={styles.headerTopRow}>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Quick Update</Text>
            <Text style={styles.headerSubtitle}>
              {currentVersionDef?.description || 'New information needed'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.devButton}
            onPress={handleDevButtonPress}
            activeOpacity={0.7}
          >
            <LogOut size={18} color="rgba(255, 255, 255, 0.5)" />
          </TouchableOpacity>
        </View>
        
        {steps.length > 1 && (
          <View style={styles.progressBar}>
            {steps.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.progressDot,
                  index <= currentStep && styles.progressDotActive,
                ]}
              />
            ))}
          </View>
        )}
      </LinearGradient>

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {steps[currentStep] === 'injuries' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Do you have any injuries or limitations?</Text>
            <Text style={styles.stepSubtitle}>
              Optional - This helps us create safer workout plans tailored to your needs
            </Text>
            
            <View style={styles.infoCard}>
              <Info size={20} color="#8B5CF6" style={styles.infoIcon} />
              <Text style={styles.infoText}>
                We&apos;ll automatically exclude or modify exercises that may aggravate your injuries
              </Text>
            </View>

            {!showInjuries ? (
              <View style={styles.optionsContainer}>
                <TouchableOpacity
                  style={styles.optionButton}
                  onPress={() => setShowInjuries(true)}
                >
                  <Text style={styles.optionButtonText}>Add Injury/Limitation</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.optionButton, styles.optionButtonSecondary]}
                  onPress={async () => {
                    setInjuries([]);
                    await handleComplete();
                  }}
                >
                  <Text style={[styles.optionButtonText, styles.optionButtonTextSecondary]}>
                    No Injuries - Continue
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <View style={styles.injuryGrid}>
                  {INJURY_AREAS.map(({ value, label }) => {
                    const injury = injuries.find(inj => inj.area === value);
                    const isSelected = !!injury;
                    
                    return (
                      <View key={value} style={styles.injurySection}>
                        <TouchableOpacity
                          style={[styles.injuryChip, isSelected && styles.injuryChipActive]}
                          onPress={() => toggleInjuryArea(value)}
                        >
                          {isSelected && (
                            <Check size={16} color="#FFFFFF" style={styles.checkIcon} />
                          )}
                          <Text style={[styles.injuryText, isSelected && styles.injuryTextActive]}>
                            {label}
                          </Text>
                        </TouchableOpacity>

                        {isSelected && (
                          <View style={styles.severityButtons}>
                            {(['mild', 'moderate', 'severe'] as const).map(severity => (
                              <TouchableOpacity
                                key={severity}
                                style={[
                                  styles.severityButton,
                                  injury.severity === severity && styles.severityButtonActive,
                                ]}
                                onPress={() => updateInjurySeverity(value, severity)}
                              >
                                <Text
                                  style={[
                                    styles.severityText,
                                    injury.severity === severity && styles.severityTextActive,
                                  ]}
                                >
                                  {severity.charAt(0).toUpperCase() + severity.slice(1)}
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </View>
                        )}
                      </View>
                    );
                  })}
                </View>

                {injuries.length > 0 && (
                  <View style={styles.selectedSection}>
                    <Text style={styles.selectedTitle}>
                      Selected: {injuries.length} {injuries.length === 1 ? 'injury' : 'injuries'}
                    </Text>
                  </View>
                )}
              </>
            )}
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <ChevronLeft size={24} color="#6B7280" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        
        {showInjuries && (
          <TouchableOpacity
            style={styles.nextButton}
            onPress={handleNext}
          >
            <LinearGradient
              colors={['#8B5CF6', '#3B82F6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.nextButtonGradient}
            >
              <Text style={styles.nextButtonText}>
                {currentStep === steps.length - 1 ? 'Complete' : 'Next'}
              </Text>
              <ChevronRight size={24} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingBottom: 30,
    paddingHorizontal: 24,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 0,
  },
  headerTitleContainer: {
    flex: 1,
  },
  devButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#E0E7FF',
    marginBottom: 24,
  },
  progressBar: {
    flexDirection: 'row',
    gap: 4,
  },
  progressDot: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
  },
  progressDotActive: {
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 40,
  },
  stepContainer: {
    gap: 20,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 4,
  },
  stepSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 12,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#F5F3FF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'flex-start',
    gap: 12,
  },
  infoIcon: {
    marginTop: 2,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  optionsContainer: {
    gap: 12,
    marginTop: 8,
  },
  optionButton: {
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
  },
  optionButtonSecondary: {
    backgroundColor: '#F3F4F6',
  },
  optionButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  optionButtonTextSecondary: {
    color: '#6B7280',
  },
  injuryGrid: {
    gap: 16,
  },
  injurySection: {
    gap: 8,
  },
  injuryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  injuryChipActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F5F3FF',
  },
  injuryText: {
    fontSize: 16,
    fontWeight: '500' as const,
    color: '#374151',
  },
  injuryTextActive: {
    color: '#8B5CF6',
  },
  checkIcon: {
    marginRight: 4,
  },
  severityButtons: {
    flexDirection: 'row',
    gap: 8,
    paddingLeft: 16,
  },
  severityButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  severityButtonActive: {
    backgroundColor: '#8B5CF6',
  },
  severityText: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#6B7280',
  },
  severityTextActive: {
    color: '#FFFFFF',
  },
  selectedSection: {
    marginTop: 8,
    padding: 12,
    backgroundColor: '#F5F3FF',
    borderRadius: 12,
  },
  selectedTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#8B5CF6',
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    gap: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  nextButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  nextButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
});
