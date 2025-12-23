import { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Keyboard, KeyboardAvoidingView, Platform, Modal, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ChevronRight, ChevronLeft, Check, Info, ChevronDown, ChevronUp, LogOut } from 'lucide-react-native';
import { useUser } from '@/contexts/UserContext';
import { useAuth } from '@/contexts/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Goal, ActivityLevel, Gender, Metabolism, UnitPreference, WorkoutSplit } from '@/types/user';
import { convertWeight, convertHeight } from '@/utils/calculator';

const STEPS = ['Goals', 'Personal', 'Body', 'Daily Activity', 'Activity', 'Metabolism', 'Equipment', 'Workout Plan'];


const WORKOUT_SPLITS = [
  { value: 'full_body' as WorkoutSplit, name: 'Full Body', description: 'Train all muscles each session' },
  { value: 'upper_lower' as WorkoutSplit, name: 'Upper/Lower', description: 'Split between upper and lower body' },
  { value: 'push_pull_legs' as WorkoutSplit, name: 'Push/Pull/Legs', description: 'Push, pull, and leg days' },
  { value: 'bro_split' as WorkoutSplit, name: 'Bro Split', description: 'One muscle group per day' },
];

const GOAL_OPTIONS: { value: Goal; emoji: string; name: string; description: string }[] = [
  { value: 'lose', emoji: '🔥', name: 'Lose Weight', description: 'Burn fat and get lean' },
  { value: 'maintain', emoji: '⚖️', name: 'Maintain Weight', description: 'Stay healthy and balanced' },
  { value: 'gain', emoji: '💪', name: 'Gain Muscle', description: 'Build strength and size' },
  { value: 'recomposition', emoji: '🔄', name: 'Recomposition', description: 'Build muscle while losing fat' },
  { value: 'strength', emoji: '🏋️', name: 'Strength', description: 'Maximum power and lifting' },
  { value: 'endurance', emoji: '🏃', name: 'Endurance', description: 'Cardio and stamina training' },
  { value: 'powerbuilding', emoji: '⚙️', name: 'Powerbuilding', description: 'Strength + hypertrophy combined' },
  { value: 'bodybuilding', emoji: '🏆', name: 'Bodybuilding', description: 'Aesthetic muscle development' },
];

const GYM_AMENITIES_CATEGORIZED = [
  {
    category: 'Chest / Triceps / Shoulders',
    items: ['Bench Press', 'Incline Bench', 'Decline Bench', 'Dumbbell Press', 'Cable Flyes', 'Shoulder Press', 'Dip Station', 'Pec Deck', 'Chest Press Machine']
  },
  {
    category: 'Back / Biceps',
    items: ['Pull-up Bar', 'Lat Pulldown', 'Cable Rows', 'Barbell Rows', 'Dumbbells', 'Preacher Curl', 'Back Extension Machine', 'T-Bar Row', 'Face Pull Station']
  },
  {
    category: 'Legs / Glutes',
    items: ['Squat Rack', 'Leg Press', 'Hamstring Curl', 'Leg Extension Machine', 'Glute Machine', 'Deadlift Platform', 'Hack Squat', 'Calf Raise Machine', 'Hip Thrust Bench']
  },
  {
    category: 'Abs / Core',
    items: ['Ab Crunch Machine', 'Hanging Leg Raise Station', 'Cable Crunch', 'Decline Bench (Abs)', 'Ab Wheel', 'Captain\'s Chair', 'Roman Chair']
  },
  {
    category: 'Cardio / Conditioning',
    items: ['Treadmill', 'Stairmaster', 'Rowing Machine', 'Stationary Bike', 'Battle Ropes', 'Elliptical', 'Assault Bike', 'SkiErg', 'Jacob\'s Ladder']
  }
];

const HOME_EQUIPMENT_CATEGORIZED = [
  {
    category: 'Free Weights',
    items: ['Dumbbells', 'Adjustable Dumbbells', 'Kettlebells', 'Barbell', 'Weight Plates', 'EZ Curl Bar']
  },
  {
    category: 'Resistance Equipment',
    items: ['Resistance Bands', 'Suspension Trainer (TRX)', 'Pull-up Bar', 'Dip Station', 'Power Tower']
  },
  {
    category: 'Benches & Racks',
    items: ['Adjustable Bench', 'Flat Bench', 'Squat Rack', 'Power Rack', 'Weight Bench with Rack']
  },
  {
    category: 'Cardio Equipment',
    items: ['Treadmill', 'Stationary Bike', 'Rowing Machine', 'Jump Rope', 'Elliptical', 'Stepper']
  },
  {
    category: 'Core & Functional',
    items: ['Yoga Mat', 'Ab Wheel', 'Medicine Ball', 'Stability Ball', 'Foam Roller', 'Battle Ropes']
  }
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { saveProfile } = useUser();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  
  const [currentStep, setCurrentStep] = useState(0);
  
  const [goals, setGoals] = useState<Goal[]>([]);
  const [infoModalVisible, setInfoModalVisible] = useState(false);
  const [selectedGoalInfo, setSelectedGoalInfo] = useState<{ name: string; description: string } | null>(null);
  const [age, setAge] = useState<number>(25);
  const [ageError, setAgeError] = useState<string>('');
  const [gender, setGender] = useState<Gender>('male');
  const [weight, setWeight] = useState<number>(70);
  const [height, setHeight] = useState<number>(175);
  const [unitPreference, setUnitPreference] = useState<UnitPreference>('metric');
  const [bodyfat, setBodyfat] = useState<number>(15);
  const [bodyfatDecimal, setBodyfatDecimal] = useState<number>(0);
  const [bodyfatInput, setBodyfatInput] = useState<string>('15.0');
  const [bodyFatModalVisible, setBodyFatModalVisible] = useState(false);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate');
  const [metabolism, setMetabolism] = useState<Metabolism>('average');


  const [hasGymMembership, setHasGymMembership] = useState<boolean | null>(null);
  const [hasHomeEquipment, setHasHomeEquipment] = useState<boolean | null>(null);
  const [showEquipmentWarning, setShowEquipmentWarning] = useState(false);

  const [workoutSplit, setWorkoutSplit] = useState<WorkoutSplit>('full_body');
  const [daysPerWeek, setDaysPerWeek] = useState(3);


  const [dailyActivityLevel, setDailyActivityLevel] = useState<'low' | 'moderate' | 'high'>('moderate');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [selectAllStates, setSelectAllStates] = useState<Record<string, boolean>>({});
  const [bodyFatInfoExpanded, setBodyFatInfoExpanded] = useState(false);
  const [devButtonPresses, setDevButtonPresses] = useState(0);

  const prevUnitRef = useRef<UnitPreference>(unitPreference);
  const isConvertingRef = useRef(false);
  const manualBodyfatRef = useRef(false);
  const devPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (prevUnitRef.current === unitPreference || isConvertingRef.current) {
      return;
    }

    isConvertingRef.current = true;
    
    if (weight > 0) {
      const convertedWeight = convertWeight(
        weight,
        prevUnitRef.current === 'metric' ? 'kg' : 'lb',
        unitPreference === 'metric' ? 'kg' : 'lb'
      );
      setWeight(Math.round(convertedWeight));
    }
    
    if (height > 0) {
      const convertedHeight = convertHeight(
        height,
        prevUnitRef.current === 'metric' ? 'cm' : 'in',
        unitPreference === 'metric' ? 'cm' : 'in'
      );
      setHeight(Math.round(convertedHeight));
    }

    prevUnitRef.current = unitPreference;
    setTimeout(() => {
      isConvertingRef.current = false;
    }, 100);
  }, [unitPreference]);

  const handleNext = async () => {
    Keyboard.dismiss();
    
    if (currentStep === 1) {
      if (age < 13) {
        setAgeError('Unnamed Fitness Tracking Demo App is for ages 13 and up');
        return;
      }
      if (age > 120) {
        setAgeError('Please enter a valid age (13-120)');
        return;
      }
      setAgeError('');
    }
    
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    Keyboard.dismiss();
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const generateReferralCode = () => {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  };

  const PRIMARY_GOALS: Goal[] = ['lose', 'maintain', 'gain', 'recomposition'];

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

  const toggleGoal = (goal: Goal) => {
    const isPrimary = PRIMARY_GOALS.includes(goal);
    
    if (goals.includes(goal)) {
      setGoals(goals.filter(g => g !== goal));
    } else {
      if (isPrimary) {
        const filtered = goals.filter(g => !PRIMARY_GOALS.includes(g));
        setGoals([...filtered, goal]);
      } else {
        setGoals([...goals, goal]);
      }
    }
  };

  const showGoalInfo = (name: string, description: string) => {
    setSelectedGoalInfo({ name, description });
    setInfoModalVisible(true);
  };

  const handleComplete = async () => {
    const finalBodyfat = parseFloat(bodyfatInput);
    
    if (finalBodyfat > 3) {
      manualBodyfatRef.current = true;
    }
    
    const profileUsername = user?.isGuest 
      ? `Guest_${Date.now().toString().slice(-6)}` 
      : (user?.username || 'User');
    
    const safeGoals = goals.length > 0 ? goals : (['maintain'] as Goal[]);
    const safeWorkoutSplit = workoutSplit || 'full_body';
    const safeDaysPerWeek = daysPerWeek >= 1 && daysPerWeek <= 7 ? daysPerWeek : 3;
    const safeAmenities = selectedAmenities.length > 0 ? selectedAmenities : (hasGymMembership === false && hasHomeEquipment === false ? [] : selectedAmenities);
    
    console.log('🔍 Step 8 validation - checking required fields...');
    console.log('  - goals:', safeGoals);
    console.log('  - age:', age);
    console.log('  - gender:', gender);
    console.log('  - weight:', weight);
    console.log('  - height:', height);
    console.log('  - activityLevel:', activityLevel);
    console.log('  - metabolism:', metabolism);
    console.log('  - unitPreference:', unitPreference);
    console.log('  - dailyActivityLevel:', dailyActivityLevel);
    console.log('  - selectedAmenities:', safeAmenities.length);
    console.log('  - workoutSplit:', safeWorkoutSplit);
    console.log('  - daysPerWeek:', safeDaysPerWeek);
    
    const newProfile = {
      id: Date.now().toString(),
      username: profileUsername,
      age: age,
      gender: gender,
      weight: weight,
      height: height,
      goals: safeGoals,
      activityLevel: activityLevel,
      metabolism: metabolism,
      bodyfat: finalBodyfat > 0 ? finalBodyfat : undefined,
      manualBodyfat: manualBodyfatRef.current,
      unitPreference: unitPreference,
      workoutSplit: safeWorkoutSplit,
      daysPerWeek: safeDaysPerWeek,
      medicalConditions: [],
      injuries: undefined,
      referralCode: generateReferralCode(),
      subscriptionTier: 'free' as const,
      healthSyncEnabled: false,
      createdAt: new Date().toISOString(),
      selectedAmenities: safeAmenities,
      dailyActivityLevel: dailyActivityLevel,
      dailyMovement: dailyActivityLevel,
      metabolismType: metabolism,
      bodyFatPercentage: finalBodyfat > 0 ? finalBodyfat : undefined,
      workoutDuration: 60,
    };
    
    console.log('✅ All required fields validated and populated');
    console.log('💾 Saving complete profile...');

    await saveProfile(newProfile);
    
    console.log('✅ Onboarding completed! User is now verified and ready to start.');
    console.log('📍 Navigating to onboarding completion confirmation screen');
    router.replace('/onboarding-complete');
  };



  const handleGymMembershipSelect = (hasGym: boolean) => {
    setHasGymMembership(hasGym);
    setHasHomeEquipment(null);
    setSelectedAmenities([]);
  };

  const isStepValid = () => {
    if (currentStep === 0) return goals.length > 0;
    if (currentStep === 1) {
      return age >= 13 && age <= 120 && weight > 0 && height > 0;
    }
    if (currentStep === 6) {
      if (hasGymMembership === null) return false;
      if (hasGymMembership === false && hasHomeEquipment === null) return false;
      if (hasGymMembership === false && hasHomeEquipment === false) return true;
      if (hasGymMembership === false && hasHomeEquipment === true) return selectedAmenities.length > 0;
      if (hasGymMembership === true) return selectedAmenities.length > 0;
      return false;
    }
    if (currentStep === 7) {
      return true;
    }
    return true;
  };

  const toggleAmenity = (amenity: string) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter(a => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };

  const toggleSelectAll = (category: string, items: string[]) => {
    const allSelected = items.every(item => selectedAmenities.includes(item));
    
    if (allSelected) {
      setSelectedAmenities(selectedAmenities.filter(a => !items.includes(a)));
      setSelectAllStates({ ...selectAllStates, [category]: false });
    } else {
      const newAmenities = [...selectedAmenities];
      items.forEach(item => {
        if (!newAmenities.includes(item)) {
          newAmenities.push(item);
        }
      });
      setSelectedAmenities(newAmenities);
      setSelectAllStates({ ...selectAllStates, [category]: true });
    }
  };

  const isCategoryFullySelected = (items: string[]) => {
    return items.length > 0 && items.every(item => selectedAmenities.includes(item));
  };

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
            <Text style={styles.headerTitle}>Let&apos;s Get Started</Text>
            <Text style={styles.headerSubtitle}>Step {currentStep + 1} of {STEPS.length}</Text>
          </View>
          <TouchableOpacity
            style={styles.devButton}
            onPress={handleDevButtonPress}
            activeOpacity={0.7}
          >
            <LogOut size={18} color="rgba(255, 255, 255, 0.5)" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.progressBar}>
          {STEPS.map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressDot,
                index <= currentStep && styles.progressDotActive,
              ]}
            />
          ))}
        </View>
      </LinearGradient>

      <KeyboardAvoidingView 
        style={styles.flex} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
      >
        <ScrollView 
          style={styles.content} 
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {currentStep === 0 && (
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>What are your goals?</Text>
              <Text style={styles.stepSubtitle}>Select one primary goal + optional additional goals</Text>
              
              <View style={styles.goalsGrid}>
                {GOAL_OPTIONS.map((option) => {
                  const isSelected = goals.includes(option.value);
                  return (
                    <TouchableOpacity
                      key={option.value}
                      style={[styles.goalCardCompact, isSelected && styles.goalCardActive]}
                      onPress={() => toggleGoal(option.value)}
                    >
                      {isSelected && (
                        <View style={styles.selectedBadge}>
                          <Check size={16} color="#FFFFFF" />
                        </View>
                      )}
                      <View style={styles.infoIconButton}>
                        <TouchableOpacity 
                          onPress={() => showGoalInfo(option.name, option.description)}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          <Info size={16} color="#9CA3AF" />
                        </TouchableOpacity>
                      </View>
                      <Text style={styles.goalEmojiCompact}>{option.emoji}</Text>
                      <Text style={[styles.goalTitleCompact, isSelected && styles.goalTitleActive]}>
                        {option.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {currentStep === 1 && (
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>Tell us about yourself</Text>
              <Text style={styles.stepSubtitle}>We&apos;ll calculate your personalized plan</Text>
              
              <View style={styles.unitToggle}>
                <TouchableOpacity
                  style={[styles.unitButton, unitPreference === 'metric' && styles.unitButtonActive]}
                  onPress={() => setUnitPreference('metric')}
                >
                  <Text style={[styles.unitText, unitPreference === 'metric' && styles.unitTextActive]}>
                    Metric (kg/cm)
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.unitButton, unitPreference === 'imperial' && styles.unitButtonActive]}
                  onPress={() => setUnitPreference('imperial')}
                >
                  <Text style={[styles.unitText, unitPreference === 'imperial' && styles.unitTextActive]}>
                    Imperial (lb/in)
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.genderContainer}>
                <TouchableOpacity
                  style={[styles.genderButton, gender === 'male' && styles.genderButtonActive]}
                  onPress={() => setGender('male')}
                >
                  <Text style={[styles.genderText, gender === 'male' && styles.genderTextActive]}>
                    Male
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.genderButton, gender === 'female' && styles.genderButtonActive]}
                  onPress={() => setGender('female')}
                >
                  <Text style={[styles.genderText, gender === 'female' && styles.genderTextActive]}>
                    Female
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Age</Text>
                <View style={styles.stepperWrapper}>
                  <View style={styles.stepperButtons}>
                    <TouchableOpacity
                      style={[styles.stepperButton, age <= 13 && styles.stepperButtonDisabled]}
                      onPress={() => {
                        const newAge = Math.max(13, age - 1);
                        setAge(newAge);
                        if (newAge >= 13 && newAge <= 120) setAgeError('');
                      }}
                      disabled={age <= 13}
                    >
                      <Text style={styles.stepperButtonText}>-</Text>
                    </TouchableOpacity>

                    <Text style={styles.stepperValue}>{age} years</Text>

                    <TouchableOpacity
                      style={[styles.stepperButton, age >= 120 && styles.stepperButtonDisabled]}
                      onPress={() => {
                        const newAge = Math.min(120, age + 1);
                        setAge(newAge);
                        if (newAge >= 13 && newAge <= 120) setAgeError('');
                      }}
                      disabled={age >= 120}
                    >
                      <Text style={styles.stepperButtonText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                {ageError ? <Text style={styles.errorText}>{ageError}</Text> : null}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Weight ({unitPreference === 'metric' ? 'kg' : 'lb'})</Text>
                <View style={styles.stepperWrapper}>
                  <View style={styles.stepperButtons}>
                    <TouchableOpacity
                      style={[
                        styles.stepperButton,
                        (unitPreference === 'metric' ? weight <= 30 : weight <= 66) && styles.stepperButtonDisabled
                      ]}
                      onPress={() => setWeight(Math.max(unitPreference === 'metric' ? 30 : 66, weight - 1))}
                      disabled={unitPreference === 'metric' ? weight <= 30 : weight <= 66}
                    >
                      <Text style={styles.stepperButtonText}>-</Text>
                    </TouchableOpacity>

                    <Text style={styles.stepperValue}>{weight} {unitPreference === 'metric' ? 'kg' : 'lb'}</Text>

                    <TouchableOpacity
                      style={[
                        styles.stepperButton,
                        (unitPreference === 'metric' ? weight >= 250 : weight >= 551) && styles.stepperButtonDisabled
                      ]}
                      onPress={() => setWeight(Math.min(unitPreference === 'metric' ? 250 : 551, weight + 1))}
                      disabled={unitPreference === 'metric' ? weight >= 250 : weight >= 551}
                    >
                      <Text style={styles.stepperButtonText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Height ({unitPreference === 'metric' ? 'cm' : 'in'})</Text>
                <View style={styles.stepperWrapper}>
                  <View style={styles.stepperButtons}>
                    <TouchableOpacity
                      style={[
                        styles.stepperButton,
                        (unitPreference === 'metric' ? height <= 120 : height <= 47) && styles.stepperButtonDisabled
                      ]}
                      onPress={() => setHeight(Math.max(unitPreference === 'metric' ? 120 : 47, height - 1))}
                      disabled={unitPreference === 'metric' ? height <= 120 : height <= 47}
                    >
                      <Text style={styles.stepperButtonText}>-</Text>
                    </TouchableOpacity>

                    <Text style={styles.stepperValue}>{height} {unitPreference === 'metric' ? 'cm' : 'in'}</Text>

                    <TouchableOpacity
                      style={[
                        styles.stepperButton,
                        (unitPreference === 'metric' ? height >= 250 : height >= 98) && styles.stepperButtonDisabled
                      ]}
                      onPress={() => setHeight(Math.min(unitPreference === 'metric' ? 250 : 98, height + 1))}
                      disabled={unitPreference === 'metric' ? height >= 250 : height >= 98}
                    >
                      <Text style={styles.stepperButtonText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          )}

          {currentStep === 2 && (
            <View style={styles.stepContainer}>
              <TouchableOpacity 
                style={styles.bodyfatInfoButton}
                onPress={() => setBodyFatInfoExpanded(!bodyFatInfoExpanded)}
                activeOpacity={0.7}
              >
                <View style={styles.bodyfatInfoHeader}>
                  <Info size={18} color="#8B5CF6" />
                  <Text style={styles.bodyfatInfoText}>What is body fat percentage?</Text>
                  {bodyFatInfoExpanded ? (
                    <ChevronUp size={18} color="#8B5CF6" />
                  ) : (
                    <ChevronDown size={18} color="#8B5CF6" />
                  )}
                </View>
              </TouchableOpacity>

              {bodyFatInfoExpanded && (
                <ScrollView 
                  style={styles.bodyfatInfoContent}
                  showsVerticalScrollIndicator={true}
                  nestedScrollEnabled={true}
                >
                  <Text style={styles.bodyfatInfoTitle}>Think you know your exact body fat percentage? 😏</Text>
                  
                  <Text style={styles.bodyfatInfoSectionTitle}>Definition</Text>
                  <Text style={styles.bodyfatInfoTextContent}>
                    Body fat percentage is the proportion of fat in your body compared to lean mass (muscles, bones, water, etc.).
                  </Text>
                  
                  <Text style={styles.bodyfatInfoSectionTitle}>Average Ranges</Text>
                  <Text style={styles.bodyfatInfoTextContent}>
                    <Text style={styles.bodyfatInfoBold}>Athletes:</Text> 6-13% (male), 14-20% (female){"\n"}
                    <Text style={styles.bodyfatInfoBold}>Fit:</Text> 14-17% (male), 21-24% (female){"\n"}
                    <Text style={styles.bodyfatInfoBold}>Average:</Text> 18-24% (male), 25-31% (female){"\n"}
                    <Text style={styles.bodyfatInfoBold}>Obese:</Text> 25%+ (male), 32%+ (female)
                  </Text>
                  
                  <Text style={styles.bodyfatInfoSectionTitle}>Measurement Methods</Text>
                  <Text style={styles.bodyfatInfoTextContent}>
                    • <Text style={styles.bodyfatInfoBold}>DEXA Scan:</Text> Most accurate (±1-2%){"\n"}
                    • <Text style={styles.bodyfatInfoBold}>Calipers:</Text> Moderate accuracy (±3-5%){"\n"}
                    • <Text style={styles.bodyfatInfoBold}>Bioelectrical Impedance:</Text> Less accurate (±5-8%){"\n"}
                    • <Text style={styles.bodyfatInfoBold}>Visual Estimation:</Text> Least accurate (±10%)
                  </Text>
                  
                  <Text style={styles.bodyfatInfoSectionTitle}>Important Note</Text>
                  <Text style={styles.bodyfatInfoTextContent}>
                    Manual entry overrides automatic estimates. Only adjust if you have accurate measurements from professional methods.
                  </Text>
                </ScrollView>
              )}

              <Text style={styles.stepTitle}>Body Composition</Text>
              <Text style={styles.stepSubtitle}>Optional but helps with accuracy</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Body Fat % (Optional)</Text>
                <Text style={styles.bodyfatDisplay}>{bodyfatInput}%</Text>
                
                <View style={styles.stepperWrapper}>
                  <Text style={styles.stepperLabel}>Whole number (1-100%)</Text>
                  <View style={styles.stepperButtons}>
                    <TouchableOpacity
                      style={[styles.stepperButton, bodyfat <= 1 && styles.stepperButtonDisabled]}
                      onPress={() => {
                        const newValue = Math.max(1, bodyfat - 1);
                        setBodyfat(newValue);
                        setBodyfatInput(`${newValue}.${bodyfatDecimal}`);
                      }}
                      disabled={bodyfat <= 1}
                    >
                      <Text style={styles.stepperButtonText}>-</Text>
                    </TouchableOpacity>

                    <Text style={styles.stepperValue}>{bodyfat}%</Text>

                    <TouchableOpacity
                      style={[styles.stepperButton, bodyfat >= 100 && styles.stepperButtonDisabled]}
                      onPress={() => {
                        const newValue = Math.min(100, bodyfat + 1);
                        setBodyfat(newValue);
                        setBodyfatInput(`${newValue}.${bodyfatDecimal}`);
                      }}
                      disabled={bodyfat >= 100}
                    >
                      <Text style={styles.stepperButtonText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                
                <View style={styles.stepperWrapper}>
                  <Text style={styles.stepperLabel}>Decimal (0.0-0.9)</Text>
                  <View style={styles.stepperButtons}>
                    <TouchableOpacity
                      style={[styles.stepperButton, bodyfatDecimal <= 0 && styles.stepperButtonDisabled]}
                      onPress={() => {
                        const newValue = Math.max(0, Math.round((bodyfatDecimal - 0.1) * 10) / 10);
                        setBodyfatDecimal(newValue);
                        setBodyfatInput(`${bodyfat}.${Math.round(newValue * 10)}`);
                      }}
                      disabled={bodyfatDecimal <= 0}
                    >
                      <Text style={styles.stepperButtonText}>-</Text>
                    </TouchableOpacity>

                    <Text style={styles.stepperValue}>{bodyfatDecimal.toFixed(1)}</Text>

                    <TouchableOpacity
                      style={[styles.stepperButton, bodyfatDecimal >= 0.9 && styles.stepperButtonDisabled]}
                      onPress={() => {
                        const newValue = Math.min(0.9, Math.round((bodyfatDecimal + 0.1) * 10) / 10);
                        setBodyfatDecimal(newValue);
                        setBodyfatInput(`${bodyfat}.${Math.round(newValue * 10)}`);
                      }}
                      disabled={bodyfatDecimal >= 0.9}
                    >
                      <Text style={styles.stepperButtonText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <Text style={styles.inputHint}>💡 Body fat percentage is used for personalized calorie and macro calculations.</Text>
              </View>
            </View>
          )}

          {currentStep === 3 && (
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>Daily Activity Level</Text>
              <Text style={styles.stepSubtitle}>What best describes your daily activity level?</Text>
              
              <TouchableOpacity
                style={[styles.activityCard, dailyActivityLevel === 'low' && styles.activityCardActive]}
                onPress={() => setDailyActivityLevel('low')}
              >
                <Text style={[styles.activityTitle, dailyActivityLevel === 'low' && styles.activityTitleActive]}>
                  Low Activity
                </Text>
                <Text style={styles.activityDescription}>Mostly sedentary or desk job</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.activityCard, dailyActivityLevel === 'moderate' && styles.activityCardActive]}
                onPress={() => setDailyActivityLevel('moderate')}
              >
                <Text style={[styles.activityTitle, dailyActivityLevel === 'moderate' && styles.activityTitleActive]}>
                  Moderate Activity
                </Text>
                <Text style={styles.activityDescription}>Light to moderate activity during the day</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.activityCard, dailyActivityLevel === 'high' && styles.activityCardActive]}
                onPress={() => setDailyActivityLevel('high')}
              >
                <Text style={[styles.activityTitle, dailyActivityLevel === 'high' && styles.activityTitleActive]}>
                  High Activity
                </Text>
                <Text style={styles.activityDescription}>Physically demanding work or constant movement</Text>
              </TouchableOpacity>
            </View>
          )}

          {currentStep === 4 && (
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>Workout Activity Level</Text>
              <Text style={styles.stepSubtitle}>How often do you exercise?</Text>
              
              <TouchableOpacity
                style={[styles.activityCard, activityLevel === 'sedentary' && styles.activityCardActive]}
                onPress={() => setActivityLevel('sedentary')}
              >
                <Text style={[styles.activityTitle, activityLevel === 'sedentary' && styles.activityTitleActive]}>
                  Sedentary
                </Text>
                <Text style={styles.activityDescription}>Little or no exercise</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.activityCard, activityLevel === 'light' && styles.activityCardActive]}
                onPress={() => setActivityLevel('light')}
              >
                <Text style={[styles.activityTitle, activityLevel === 'light' && styles.activityTitleActive]}>
                  Lightly Active
                </Text>
                <Text style={styles.activityDescription}>Exercise 1-3 times/week</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.activityCard, activityLevel === 'moderate' && styles.activityCardActive]}
                onPress={() => setActivityLevel('moderate')}
              >
                <Text style={[styles.activityTitle, activityLevel === 'moderate' && styles.activityTitleActive]}>
                  Moderately Active
                </Text>
                <Text style={styles.activityDescription}>Exercise 3-5 times/week</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.activityCard, activityLevel === 'active' && styles.activityCardActive]}
                onPress={() => setActivityLevel('active')}
              >
                <Text style={[styles.activityTitle, activityLevel === 'active' && styles.activityTitleActive]}>
                  Very Active
                </Text>
                <Text style={styles.activityDescription}>Exercise 6-7 times/week</Text>
              </TouchableOpacity>
            </View>
          )}

          {currentStep === 5 && (
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>Metabolism Type</Text>
              <Text style={styles.stepSubtitle}>How would you describe your metabolism?</Text>
              
              <TouchableOpacity
                style={[styles.activityCard, metabolism === 'clinically_slow' && styles.activityCardActive]}
                onPress={() => setMetabolism('clinically_slow')}
              >
                <Text style={[styles.activityTitle, metabolism === 'clinically_slow' && styles.activityTitleActive]}>
                  Clinically Slow (Metabolic condition diagnosed by doctor)
                </Text>
                <Text style={styles.activityDescription}>Officially diagnosed metabolic condition affecting calorie burn.</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.activityCard, metabolism === 'slow' && styles.activityCardActive]}
                onPress={() => setMetabolism('slow')}
              >
                <Text style={[styles.activityTitle, metabolism === 'slow' && styles.activityTitleActive]}>
                  Slow
                </Text>
                <Text style={styles.activityDescription}>Slower than average metabolism; may burn fewer calories naturally.</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.activityCard, metabolism === 'average' && styles.activityCardActive]}
                onPress={() => setMetabolism('average')}
              >
                <Text style={[styles.activityTitle, metabolism === 'average' && styles.activityTitleActive]}>
                  Average / Normal
                </Text>
                <Text style={styles.activityDescription}>Typical energy expenditure for your weight and lifestyle.</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.activityCard, metabolism === 'fast' && styles.activityCardActive]}
                onPress={() => setMetabolism('fast')}
              >
                <Text style={[styles.activityTitle, metabolism === 'fast' && styles.activityTitleActive]}>
                  Fast
                </Text>
                <Text style={styles.activityDescription}>Slightly higher metabolism than average.</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.activityCard, metabolism === 'clinically_fast' && styles.activityCardActive]}
                onPress={() => setMetabolism('clinically_fast')}
              >
                <Text style={[styles.activityTitle, metabolism === 'clinically_fast' && styles.activityTitleActive]}>
                  Clinically Fast (Metabolic condition diagnosed by doctor)
                </Text>
                <Text style={styles.activityDescription}>Officially diagnosed condition that increases resting metabolism.</Text>
              </TouchableOpacity>
            </View>
          )}


          {currentStep === 6 && (
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>Gym Membership</Text>
              <Text style={styles.stepSubtitle}>Do you have access to a gym?</Text>
              <Text style={styles.requiredText}>* Required</Text>
              
              <View style={styles.gymQuestionContainer}>
                <TouchableOpacity
                  style={[
                    styles.gymAnswerButton,
                    hasGymMembership === true && styles.gymAnswerButtonSelected
                  ]}
                  onPress={() => handleGymMembershipSelect(true)}
                >
                  {hasGymMembership === true && (
                    <Check size={20} color="#FFFFFF" style={styles.checkIconInline} />
                  )}
                  <Text style={styles.gymAnswerButtonText}>Yes - I have gym access</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.gymAnswerButton,
                    styles.gymAnswerButtonSecondary,
                    hasGymMembership === false && styles.gymAnswerButtonSelectedSecondary
                  ]}
                  onPress={() => handleGymMembershipSelect(false)}
                >
                  {hasGymMembership === false && (
                    <Check size={20} color="#6B7280" style={styles.checkIconInline} />
                  )}
                  <Text style={[styles.gymAnswerButtonText, styles.gymAnswerButtonTextSecondary]}>
                    No - Home workouts only
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {currentStep === 6 && hasGymMembership !== null && (
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>Available Equipment</Text>
              <Text style={styles.stepSubtitle}>
                {hasGymMembership 
                  ? 'Select the gym equipment you have access to' 
                  : 'Do you have any equipment at home?'}
              </Text>
              
              {!hasGymMembership && hasHomeEquipment === null ? (
                <View style={styles.gymQuestionContainer}>
                  <TouchableOpacity
                    style={styles.gymAnswerButton}
                    onPress={() => setHasHomeEquipment(true)}
                  >
                    <Text style={styles.gymAnswerButtonText}>Yes - I have equipment at home</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.gymAnswerButton, styles.gymAnswerButtonSecondary]}
                    onPress={() => {
                      setHasHomeEquipment(false);
                      setSelectedAmenities([]);
                    }}
                  >
                    <Text style={[styles.gymAnswerButtonText, styles.gymAnswerButtonTextSecondary]}>
                      No - Bodyweight exercises only
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  {!hasGymMembership && (
                    <TouchableOpacity
                      style={styles.changeGymButton}
                      onPress={() => {
                        setHasHomeEquipment(null);
                        setSelectedAmenities([]);
                      }}
                    >
                      <Text style={styles.changeGymButtonText}>
                        {hasHomeEquipment ? 'Home Equipment' : 'Bodyweight Only'} - Tap to change
                      </Text>
                    </TouchableOpacity>
                  )}

                  {(hasGymMembership || hasHomeEquipment) && (
                    <View style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>
                        {hasGymMembership ? 'Gym Amenities' : 'Home Equipment'} (Select all that apply)
                      </Text>
                      <ScrollView 
                        style={styles.amenitiesScrollContainer}
                        showsVerticalScrollIndicator={false}
                      >
                        {(hasGymMembership ? GYM_AMENITIES_CATEGORIZED : HOME_EQUIPMENT_CATEGORIZED).map((categoryGroup, catIndex) => {
                          const allSelected = isCategoryFullySelected(categoryGroup.items);
                          return (
                          <View key={catIndex} style={styles.categoryContainer}>
                            <View style={styles.categoryHeader}>
                              <Text style={styles.categoryTitle}>{categoryGroup.category}</Text>
                              <TouchableOpacity
                                style={[styles.selectAllToggle, allSelected && styles.selectAllToggleActive]}
                                onPress={() => toggleSelectAll(categoryGroup.category, categoryGroup.items)}
                                activeOpacity={0.7}
                              >
                                {allSelected && <Check size={14} color="#FFFFFF" style={styles.selectAllCheckIcon} />}
                                <Text style={[styles.selectAllText, allSelected && styles.selectAllTextActive]}>
                                  {allSelected ? 'Deselect All' : 'Select All'}
                                </Text>
                              </TouchableOpacity>
                            </View>
                            <View style={styles.amenitiesGrid}>
                              {categoryGroup.items.map((amenity) => {
                                const isSelected = selectedAmenities.includes(amenity);
                                return (
                                  <TouchableOpacity
                                    key={amenity}
                                    style={[styles.amenityChip, isSelected && styles.amenityChipActive]}
                                    onPress={() => toggleAmenity(amenity)}
                                  >
                                    {isSelected && <Check size={14} color="#FFFFFF" style={styles.checkIcon} />}
                                    <Text style={[styles.amenityText, isSelected && styles.amenityTextActive]}>
                                      {amenity}
                                    </Text>
                                  </TouchableOpacity>
                                );
                              })}
                            </View>
                          </View>
                        );
                        })}
                      </ScrollView>
                    </View>
                  )}

                  {showEquipmentWarning && (
                    <View style={styles.warningCard}>
                      <Info size={20} color="#F59E0B" />
                      <Text style={styles.warningText}>
                        Wait — are you sure you&apos;ve added all the equipment you have available? You can always update this later in Settings.
                      </Text>
                      <View style={styles.warningButtons}>
                        <TouchableOpacity
                          style={styles.warningButton}
                          onPress={() => setShowEquipmentWarning(false)}
                        >
                          <Text style={styles.warningButtonText}>Review Selection</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.warningButton, styles.warningButtonPrimary]}
                          onPress={() => {
                            setShowEquipmentWarning(false);
                            handleNext();
                          }}
                        >
                          <Text style={[styles.warningButtonText, styles.warningButtonTextPrimary]}>Continue</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </>
              )}
            </View>
          )}

          {currentStep === 7 && hasGymMembership !== null && (
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>Workout Plan</Text>
              <Text style={styles.stepSubtitle}>Customize your training schedule</Text>
              
              <View style={styles.daysContainer}>
                <Text style={styles.inputLabel}>Days per week</Text>
                <View style={styles.daysGrid}>
                  {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                    <TouchableOpacity
                      key={day}
                      style={[styles.dayButton, daysPerWeek === day && styles.dayButtonActive]}
                      onPress={() => setDaysPerWeek(day)}
                    >
                      <Text style={[styles.dayText, daysPerWeek === day && styles.dayTextActive]}>
                        {day}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Training Split</Text>
                <Text style={styles.inputHint}>Choose how you want to structure your workouts</Text>
              </View>

              {WORKOUT_SPLITS.map((split) => (
                <TouchableOpacity
                  key={split.value}
                  style={[styles.splitCard, workoutSplit === split.value && styles.splitCardActive]}
                  onPress={() => setWorkoutSplit(split.value)}
                >
                  <Text style={[styles.splitTitle, workoutSplit === split.value && styles.splitTitleActive]}>
                    {split.name}
                  </Text>
                  <Text style={styles.splitDescription}>{split.description}</Text>
                </TouchableOpacity>
              ))}
              
              <View style={styles.infoCard}>
                <Info size={18} color="#8B5CF6" />
                <Text style={styles.infoCardText}>
                  Your workouts will be customized based on your goals, time available, and chosen muscle groups. Elite programming principles will be applied automatically.
                </Text>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <ChevronLeft size={24} color="#6B7280" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.nextButton, !isStepValid() && styles.nextButtonDisabled]}
          onPress={handleNext}
          disabled={!isStepValid()}
        >
          <LinearGradient
            colors={isStepValid() ? ['#8B5CF6', '#3B82F6'] : ['#D1D5DB', '#9CA3AF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.nextButtonGradient}
          >
            <Text style={styles.nextButtonText}>
              {currentStep === STEPS.length - 1 ? 'Complete' : 'Next'}
            </Text>
            <ChevronRight size={24} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <Modal
        visible={infoModalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setInfoModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setInfoModalVisible(false)}
        >
          <View>
            <View style={styles.infoModalContent}>
              {selectedGoalInfo && (
                <>
                  <Text style={styles.infoModalTitle}>{selectedGoalInfo.name}</Text>
                  <Text style={styles.infoModalDescription}>{selectedGoalInfo.description}</Text>
                  <TouchableOpacity 
                    style={styles.infoModalButton}
                    onPress={() => setInfoModalVisible(false)}
                  >
                    <Text style={styles.infoModalButtonText}>Got it</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal
        visible={bodyFatModalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setBodyFatModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity 
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => setBodyFatModalVisible(false)}
          />
          <ScrollView 
            contentContainerStyle={styles.bodyFatModalScrollContent}
            showsVerticalScrollIndicator={false}
          >
            <TouchableOpacity activeOpacity={1}>
              <View style={styles.bodyFatModalContent}>
                <Text style={styles.bodyFatModalTitle}>What is body fat percentage?</Text>
                
                <Text style={styles.bodyFatModalSectionTitle}>Definition</Text>
                <Text style={styles.bodyFatModalText}>
                  Body fat percentage is the proportion of fat in your body compared to lean mass (muscles, bones, water, etc.).
                </Text>
                
                <Text style={styles.bodyFatModalSectionTitle}>Average Ranges</Text>
                <Text style={styles.bodyFatModalText}>
                  <Text style={styles.bodyFatModalBold}>Athletes:</Text> 6-13% (male), 14-20% (female){'\n'}
                  <Text style={styles.bodyFatModalBold}>Fit:</Text> 14-17% (male), 21-24% (female){'\n'}
                  <Text style={styles.bodyFatModalBold}>Average:</Text> 18-24% (male), 25-31% (female){'\n'}
                  <Text style={styles.bodyFatModalBold}>Obese:</Text> 25%+ (male), 32%+ (female)
                </Text>
                
                <Text style={styles.bodyFatModalSectionTitle}>Measurement Methods</Text>
                <Text style={styles.bodyFatModalText}>
                  • <Text style={styles.bodyFatModalBold}>DEXA Scan:</Text> Most accurate (±1-2%){'\n'}
                  • <Text style={styles.bodyFatModalBold}>Calipers:</Text> Moderate accuracy (±3-5%){'\n'}
                  • <Text style={styles.bodyFatModalBold}>Bioelectrical Impedance:</Text> Less accurate (±5-8%){'\n'}
                  • <Text style={styles.bodyFatModalBold}>Visual Estimation:</Text> Least accurate (±10%)
                </Text>
                
                <Text style={styles.bodyFatModalSectionTitle}>Important Note</Text>
                <Text style={styles.bodyFatModalText}>
                  Manual entry overrides automatic estimates. Only adjust if you have accurate measurements from professional methods.
                </Text>
                
                <TouchableOpacity 
                  style={styles.bodyFatModalButton}
                  onPress={() => setBodyFatModalVisible(false)}
                >
                  <Text style={styles.bodyFatModalButtonText}>Got it</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  flex: {
    flex: 1,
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
  goalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  goalCardCompact: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    position: 'relative' as const,
  },
  goalCardActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F5F3FF',
  },
  selectedBadge: {
    position: 'absolute' as const,
    top: 8,
    right: 8,
    backgroundColor: '#8B5CF6',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoIconButton: {
    position: 'absolute' as const,
    top: 8,
    left: 8,
    padding: 4,
  },
  goalEmojiCompact: {
    fontSize: 32,
    marginBottom: 8,
  },
  goalTitleCompact: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
    textAlign: 'center',
  },
  goalTitleActive: {
    color: '#8B5CF6',
  },
  unitToggle: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  unitButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  unitButtonActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F5F3FF',
  },
  unitText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
  },
  unitTextActive: {
    color: '#8B5CF6',
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  genderButtonActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F5F3FF',
  },
  genderText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#374151',
  },
  genderTextActive: {
    color: '#8B5CF6',
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    color: '#111827',
  },
  inputHint: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  passwordInput: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    color: '#111827',
  },
  eyeIconButton: {
    padding: 16,
  },
  eyeIconText: {
    fontSize: 18,
  },
  bodyfatDisplay: {
    fontSize: 48,
    fontWeight: '700' as const,
    color: '#111827',
    textAlign: 'center',
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 16,
    overflow: 'visible' as const,
    alignSelf: 'center' as const,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  stepperWrapper: {
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  stepperLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 12,
  },
  stepperButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperButton: {
    backgroundColor: '#8B5CF6',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    minWidth: 60,
    alignItems: 'center',
  },
  stepperButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  stepperButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700' as const,
  },
  stepperValue: {
    fontSize: 24,
    fontWeight: '700' as const,
    marginHorizontal: 24,
    minWidth: 80,
    textAlign: 'center',
    color: '#111827',
  },
  bodyfatInfoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#F5F3FF',
    borderRadius: 12,
  },
  bodyfatInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bodyfatInfoText: {
    fontSize: 14,
    color: '#8B5CF6',
    fontWeight: '500' as const,
    flex: 1,
  },
  bodyfatInfoContent: {
    maxHeight: 300,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  bodyfatInfoTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#8B5CF6',
    marginBottom: 12,
  },
  bodyfatInfoSectionTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
    marginTop: 12,
    marginBottom: 6,
  },
  bodyfatInfoTextContent: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 20,
  },
  bodyfatInfoBold: {
    fontWeight: '600' as const,
    color: '#111827',
  },
  activityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  activityCardActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F5F3FF',
  },
  activityTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 4,
  },
  activityTitleActive: {
    color: '#8B5CF6',
  },
  activityDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  conditionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  conditionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    gap: 6,
  },
  conditionChipActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F5F3FF',
  },
  conditionText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#374151',
  },
  conditionTextActive: {
    color: '#8B5CF6',
  },
  checkIcon: {
    marginRight: 4,
  },
  customConditionContainer: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-end',
  },
  addButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#8B5CF6',
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  selectedConditions: {
    gap: 8,
  },
  selectedTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
  },
  selectedChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#F5F3FF',
    alignSelf: 'flex-start' as const,
  },
  selectedChipText: {
    fontSize: 14,
    color: '#8B5CF6',
  },
  splitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  splitCardActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F5F3FF',
  },
  splitTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 4,
  },
  splitTitleActive: {
    color: '#8B5CF6',
  },
  splitDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  daysContainer: {
    gap: 12,
    marginTop: 8,
  },
  daysGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  dayButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  dayButtonActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#8B5CF6',
  },
  dayText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#374151',
  },
  dayTextActive: {
    color: '#FFFFFF',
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
  nextButtonDisabled: {
    opacity: 0.5,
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
  medicalOptionsContainer: {
    gap: 12,
  },
  medicalOptionButton: {
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
  },
  medicalOptionButtonSecondary: {
    backgroundColor: '#F3F4F6',
  },
  medicalOptionButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  medicalOptionButtonTextSecondary: {
    color: '#6B7280',
  },
  gymQuestionContainer: {
    gap: 12,
  },
  gymQuestionText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 8,
  },
  gymAnswerButton: {
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
  },
  gymAnswerButtonSecondary: {
    backgroundColor: '#F3F4F6',
  },
  gymAnswerButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  gymAnswerButtonTextSecondary: {
    color: '#6B7280',
  },
  changeGymButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    marginBottom: 12,
  },
  changeGymButtonText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#8B5CF6',
  },

  experienceGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  experienceButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  experienceButtonActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F5F3FF',
  },
  experienceText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
  },
  experienceTextActive: {
    color: '#8B5CF6',
  },
  amenitiesScrollContainer: {
    maxHeight: 400,
  },
  categoryContainer: {
    marginBottom: 20,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    marginBottom: 12,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#374151',
    flex: 1,
  },
  selectAllToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    gap: 4,
  },
  selectAllToggleActive: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  selectAllText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  selectAllTextActive: {
    color: '#FFFFFF',
  },
  selectAllCheckIcon: {
    marginRight: 2,
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingBottom: 8,
  },
  amenityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    gap: 4,
  },
  amenityChipActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#8B5CF6',
  },
  amenityText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#374151',
  },
  amenityTextActive: {
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  infoModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '90%',
    maxWidth: 340,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  infoModalTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  infoModalDescription: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 20,
  },
  infoModalButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  infoModalButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  bodyFatModalScrollContent: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  bodyFatModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  bodyFatModalTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 20,
    textAlign: 'center',
  },
  bodyFatModalSectionTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#8B5CF6',
    marginTop: 16,
    marginBottom: 8,
  },
  bodyFatModalText: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 24,
  },
  bodyFatModalBold: {
    fontWeight: '600' as const,
    color: '#111827',
  },
  bodyFatModalButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  bodyFatModalButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
  },
  addConditionButton: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  addConditionButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6B7280',
  },

  gymAnswerButtonSelected: {
    backgroundColor: '#7C3AED',
    borderWidth: 3,
    borderColor: '#8B5CF6',
  },
  gymAnswerButtonSelectedSecondary: {
    backgroundColor: '#E5E7EB',
    borderWidth: 3,
    borderColor: '#9CA3AF',
  },
  checkIconInline: {
    marginRight: 8,
  },
  warningCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
    gap: 12,
  },
  warningText: {
    fontSize: 14,
    color: '#78350F',
    lineHeight: 20,
  },
  warningButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  warningButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#F59E0B',
    alignItems: 'center',
  },
  warningButtonPrimary: {
    backgroundColor: '#F59E0B',
  },
  warningButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#F59E0B',
  },
  warningButtonTextPrimary: {
    color: '#FFFFFF',
  },
  requiredText: {
    fontSize: 13,
    color: '#EF4444',
    fontWeight: '600' as const,
    marginTop: -8,
    marginBottom: 8,
  },
  complexityNote: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 20,
    marginTop: 12,
    paddingHorizontal: 4,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#F5F3FF',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
  },
  infoCardText: {
    flex: 1,
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 20,
  },
});
