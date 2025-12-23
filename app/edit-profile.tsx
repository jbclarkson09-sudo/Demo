import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, Stack } from 'expo-router';
import { ArrowLeft, Save } from 'lucide-react-native';
import { useUser } from '@/contexts/UserContext';
import { useWeightTracker } from '@/contexts/WeightTrackerContext';
import { useState, useEffect } from 'react';
import { Gender, ActivityLevel, Metabolism, UnitPreference, Goal, WorkoutSplit } from '@/types/user';

const GOAL_OPTIONS: { value: Goal; emoji: string; name: string }[] = [
  { value: 'lose', emoji: '🔥', name: 'Lose Weight' },
  { value: 'maintain', emoji: '⚖️', name: 'Maintain Weight' },
  { value: 'gain', emoji: '💪', name: 'Gain Muscle' },
  { value: 'recomposition', emoji: '🔄', name: 'Recomposition' },
  { value: 'strength', emoji: '🏋️', name: 'Strength' },
  { value: 'endurance', emoji: '🏃', name: 'Endurance' },
  { value: 'powerbuilding', emoji: '⚙️', name: 'Powerbuilding' },
  { value: 'bodybuilding', emoji: '🏆', name: 'Bodybuilding' },
];

const WORKOUT_SPLITS = [
  { value: 'full_body' as WorkoutSplit, name: 'Full Body' },
  { value: 'upper_lower' as WorkoutSplit, name: 'Upper/Lower' },
  { value: 'push_pull_legs' as WorkoutSplit, name: 'Push/Pull/Legs' },
  { value: 'bro_split' as WorkoutSplit, name: 'Bro Split' },
];

export default function EditProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, updateProfile } = useUser();
  const { addWeightEntry } = useWeightTracker();
  
  const [nickname, setNickname] = useState(profile?.nickname || '');
  const [age, setAge] = useState(profile?.age?.toString() || '25');
  const [gender, setGender] = useState<Gender>(profile?.gender || 'male');
  const [weight, setWeight] = useState(profile?.weight?.toString() || '70');
  const [height, setHeight] = useState(profile?.height?.toString() || '175');
  const [bodyfat, setBodyfat] = useState(profile?.bodyfat?.toString() || '');
  const [goals, setGoals] = useState<Goal[]>(profile?.goals || ['maintain']);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(profile?.activityLevel || 'moderate');
  const [metabolism, setMetabolism] = useState<Metabolism>(profile?.metabolism || 'average');
  const [unitPreference, setUnitPreference] = useState<UnitPreference>(profile?.unitPreference || 'metric');
  const [workoutSplit, setWorkoutSplit] = useState<WorkoutSplit>(profile?.workoutSplit || 'full_body');
  const [daysPerWeek, setDaysPerWeek] = useState(profile?.daysPerWeek || 3);
  const [workoutDuration, setWorkoutDuration] = useState(profile?.workoutDuration?.toString() || '60');

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setNickname(profile.nickname || '');
      setAge(profile.age?.toString() || '25');
      setGender(profile.gender || 'male');
      setWeight(profile.weight?.toString() || '70');
      setHeight(profile.height?.toString() || '175');
      setBodyfat(profile.bodyfat?.toString() || '');
      setGoals(profile.goals || ['maintain']);
      setActivityLevel(profile.activityLevel || 'moderate');
      setMetabolism(profile.metabolism || 'average');
      setUnitPreference(profile.unitPreference || 'metric');
      setWorkoutSplit(profile.workoutSplit || 'full_body');
      setDaysPerWeek(profile.daysPerWeek || 3);
      setWorkoutDuration(profile.workoutDuration?.toString() || '60');
    }
  }, [profile]);

  const handleSave = async () => {
    setIsSaving(true);
    
    try {
      const parsedAge = parseInt(age);
      const parsedWeight = parseFloat(weight);
      const parsedHeight = parseFloat(height);
      const parsedBodyfat = bodyfat ? parseFloat(bodyfat) : undefined;

      if (isNaN(parsedAge) || parsedAge < 13 || parsedAge > 120) {
        Alert.alert('Invalid Age', 'Please enter a valid age between 13 and 120.');
        setIsSaving(false);
        return;
      }

      if (isNaN(parsedWeight) || parsedWeight <= 0) {
        Alert.alert('Invalid Weight', 'Please enter a valid weight.');
        setIsSaving(false);
        return;
      }

      if (isNaN(parsedHeight) || parsedHeight <= 0) {
        Alert.alert('Invalid Height', 'Please enter a valid height.');
        setIsSaving(false);
        return;
      }

      const parsedWorkoutDuration = parseInt(workoutDuration);
      if (isNaN(parsedWorkoutDuration) || parsedWorkoutDuration < 10 || parsedWorkoutDuration > 180) {
        Alert.alert('Invalid Duration', 'Workout duration must be between 10 and 180 minutes.');
        setIsSaving(false);
        return;
      }

      const oldWeight = profile?.weight;
      const hasWeightChanged = oldWeight && parsedWeight !== oldWeight;

      await updateProfile({
        nickname: nickname || undefined,
        age: parsedAge,
        gender,
        weight: parsedWeight,
        height: parsedHeight,
        bodyfat: parsedBodyfat,
        goals,
        activityLevel,
        metabolism,
        unitPreference,
        workoutSplit,
        daysPerWeek,
        workoutDuration: parsedWorkoutDuration,
      });

      if (hasWeightChanged) {
        await addWeightEntry(parsedWeight, 'Updated in profile settings');
      }

      Alert.alert('Success', 'Profile updated successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch {
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleGoal = (goal: Goal) => {
    const PRIMARY_GOALS: Goal[] = ['lose', 'maintain', 'gain', 'recomposition'];
    const isPrimary = PRIMARY_GOALS.includes(goal);
    
    if (goals.includes(goal)) {
      const filtered = goals.filter(g => g !== goal);
      if (filtered.length === 0 && isPrimary) {
        setGoals([goal]);
      } else {
        setGoals(filtered);
      }
    } else {
      if (isPrimary) {
        const filtered = goals.filter(g => !PRIMARY_GOALS.includes(g));
        setGoals([...filtered, goal]);
      } else {
        setGoals([...goals, goal]);
      }
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <LinearGradient
        colors={['#8B5CF6', '#7C3AED']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 12 }]}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <TouchableOpacity 
            style={styles.saveButton} 
            onPress={handleSave}
            disabled={isSaving}
          >
            <Save size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Preferred Name (Nickname)</Text>
              <TextInput
                style={styles.input}
                value={nickname}
                onChangeText={setNickname}
                placeholder="How should we call you?"
                placeholderTextColor="#9CA3AF"
              />
              <Text style={styles.inputHint}>This will be used in welcome messages</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Gender</Text>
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
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Age</Text>
              <TextInput
                style={styles.input}
                value={age}
                onChangeText={setAge}
                keyboardType="numeric"
                placeholder="25"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Weight ({unitPreference === 'metric' ? 'kg' : 'lb'})</Text>
              <TextInput
                style={styles.input}
                value={weight}
                onChangeText={setWeight}
                keyboardType="decimal-pad"
                placeholder="70"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Height ({unitPreference === 'metric' ? 'cm' : 'in'})</Text>
              <TextInput
                style={styles.input}
                value={height}
                onChangeText={setHeight}
                keyboardType="decimal-pad"
                placeholder="175"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Body Fat % (Optional)</Text>
              <TextInput
                style={styles.input}
                value={bodyfat}
                onChangeText={setBodyfat}
                keyboardType="decimal-pad"
                placeholder="15"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Goals</Text>
          <View style={styles.card}>
            <View style={styles.goalsGrid}>
              {GOAL_OPTIONS.map((option) => {
                const isSelected = goals.includes(option.value);
                return (
                  <TouchableOpacity
                    key={option.value}
                    style={[styles.goalChip, isSelected && styles.goalChipActive]}
                    onPress={() => toggleGoal(option.value)}
                  >
                    <Text style={styles.goalEmoji}>{option.emoji}</Text>
                    <Text style={[styles.goalText, isSelected && styles.goalTextActive]}>
                      {option.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Preferences</Text>
          
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Unit Preference</Text>
              <View style={styles.unitToggle}>
                <TouchableOpacity
                  style={[styles.unitButton, unitPreference === 'metric' && styles.unitButtonActive]}
                  onPress={() => setUnitPreference('metric')}
                >
                  <Text style={[styles.unitText, unitPreference === 'metric' && styles.unitTextActive]}>
                    Metric (kg, cm)
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.unitButton, unitPreference === 'imperial' && styles.unitButtonActive]}
                  onPress={() => setUnitPreference('imperial')}
                >
                  <Text style={[styles.unitText, unitPreference === 'imperial' && styles.unitTextActive]}>
                    Imperial (lb, in)
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Activity & Fitness</Text>
          
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Activity Level</Text>
              <View style={styles.activityGrid}>
                {[
                  { value: 'sedentary', label: 'Sedentary' },
                  { value: 'light', label: 'Light' },
                  { value: 'moderate', label: 'Moderate' },
                  { value: 'active', label: 'Active' },
                ].map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[styles.activityChip, activityLevel === option.value && styles.activityChipActive]}
                    onPress={() => setActivityLevel(option.value as ActivityLevel)}
                  >
                    <Text style={[styles.activityText, activityLevel === option.value && styles.activityTextActive]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Metabolism</Text>
              <View style={styles.activityGrid}>
                {[
                  { value: 'clinically_slow', label: 'Very Slow' },
                  { value: 'slow', label: 'Slow' },
                  { value: 'average', label: 'Average' },
                  { value: 'fast', label: 'Fast' },
                  { value: 'clinically_fast', label: 'Very Fast' },
                ].map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[styles.activityChip, metabolism === option.value && styles.activityChipActive]}
                    onPress={() => setMetabolism(option.value as Metabolism)}
                  >
                    <Text style={[styles.activityText, metabolism === option.value && styles.activityTextActive]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Workout Plan</Text>
          
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Workout Split</Text>
              <View style={styles.splitGrid}>
                {WORKOUT_SPLITS.map((split) => (
                  <TouchableOpacity
                    key={split.value}
                    style={[styles.splitChip, workoutSplit === split.value && styles.splitChipActive]}
                    onPress={() => setWorkoutSplit(split.value)}
                  >
                    <Text style={[styles.splitText, workoutSplit === split.value && styles.splitTextActive]}>
                      {split.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Days Per Week</Text>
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
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Training Preferences</Text>
          
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Preferred Workout Duration (minutes)</Text>
              <TextInput
                style={styles.input}
                value={workoutDuration}
                onChangeText={setWorkoutDuration}
                keyboardType="numeric"
                placeholder="60"
                placeholderTextColor="#9CA3AF"
              />
              <Text style={styles.inputHint}>Equipment can be edited in Settings</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <TouchableOpacity 
            style={[styles.saveButtonLarge, isSaving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={isSaving}
          >
            <Save size={20} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>{isSaving ? 'Saving...' : 'Save Changes'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  saveButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    gap: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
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
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    color: '#111827',
  },
  inputHint: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 8,
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  genderButtonActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F5F3FF',
  },
  genderText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  genderTextActive: {
    color: '#8B5CF6',
  },
  unitToggle: {
    flexDirection: 'row',
    gap: 12,
  },
  unitButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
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
    color: '#6B7280',
  },
  unitTextActive: {
    color: '#8B5CF6',
  },
  goalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  goalChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    gap: 6,
  },
  goalChipActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F5F3FF',
  },
  goalEmoji: {
    fontSize: 16,
  },
  goalText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  goalTextActive: {
    color: '#8B5CF6',
  },
  activityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  activityChip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  activityChipActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F5F3FF',
  },
  activityText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  activityTextActive: {
    color: '#8B5CF6',
  },
  splitGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  splitChip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  splitChipActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F5F3FF',
  },
  splitText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  splitTextActive: {
    color: '#8B5CF6',
  },
  daysGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  dayButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  dayButtonActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#8B5CF6',
  },
  dayText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  dayTextActive: {
    color: '#FFFFFF',
  },
  equipmentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  equipmentChip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  equipmentChipActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F5F3FF',
  },
  equipmentText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  equipmentTextActive: {
    color: '#8B5CF6',
  },
  saveButtonLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B5CF6',
    borderRadius: 16,
    paddingVertical: 18,
    gap: 10,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
});
