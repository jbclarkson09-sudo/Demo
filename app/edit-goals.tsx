import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, Stack } from 'expo-router';
import { ArrowLeft, Save, Target, TrendingUp, Scale } from 'lucide-react-native';
import { useUser } from '@/contexts/UserContext';
import { useState, useEffect } from 'react';
import { Goal } from '@/types/user';

const GOAL_OPTIONS: { value: Goal; label: string; description: string; emoji: string }[] = [
  { value: 'lose', label: 'Fat Loss', description: 'Lose weight and reduce body fat', emoji: '🔥' },
  { value: 'gain', label: 'Muscle Gain', description: 'Build muscle and increase size', emoji: '💪' },
  { value: 'maintain', label: 'Maintenance', description: 'Maintain current physique', emoji: '⚖️' },
  { value: 'recomposition', label: 'Recomposition', description: 'Lose fat while building muscle', emoji: '🎯' },
  { value: 'strength', label: 'Strength', description: 'Increase overall strength', emoji: '🏋️' },
  { value: 'endurance', label: 'Endurance', description: 'Improve stamina and endurance', emoji: '🏃' },
  { value: 'powerbuilding', label: 'Powerbuilding', description: 'Build strength and muscle', emoji: '⚡' },
  { value: 'bodybuilding', label: 'Bodybuilding', description: 'Focus on aesthetics and size', emoji: '🦾' },
];

export default function EditGoalsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, updateProfile } = useUser();
  
  const [targetWeight, setTargetWeight] = useState<string>(profile?.targetWeight?.toString() || profile?.weight.toString() || '');
  const [targetBodyFat, setTargetBodyFat] = useState<string>(profile?.bodyfat?.toString() || '');
  const [selectedGoals, setSelectedGoals] = useState<Goal[]>(profile?.goals || ['maintain']);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setTargetWeight(profile.targetWeight?.toString() || profile.weight.toString());
      setTargetBodyFat(profile.bodyfat?.toString() || '');
      setSelectedGoals(profile.goals || ['maintain']);
    }
  }, [profile]);

  const toggleGoal = (goal: Goal) => {
    if (selectedGoals.includes(goal)) {
      if (selectedGoals.length > 1) {
        setSelectedGoals(selectedGoals.filter(g => g !== goal));
      } else {
        Alert.alert('Goal Required', 'You must have at least one goal selected.');
      }
    } else {
      setSelectedGoals([...selectedGoals, goal]);
    }
  };

  const handleSave = async () => {
    if (!profile) return;

    const parsedTargetWeight = parseFloat(targetWeight);
    const parsedTargetBodyFat = targetBodyFat ? parseFloat(targetBodyFat) : undefined;

    if (isNaN(parsedTargetWeight) || parsedTargetWeight <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid target weight.');
      return;
    }

    if (parsedTargetBodyFat !== undefined && (isNaN(parsedTargetBodyFat) || parsedTargetBodyFat < 0 || parsedTargetBodyFat > 100)) {
      Alert.alert('Invalid Input', 'Body fat percentage must be between 0 and 100.');
      return;
    }

    if (selectedGoals.length === 0) {
      Alert.alert('Goal Required', 'Please select at least one goal.');
      return;
    }

    setIsSaving(true);

    try {
      await updateProfile({
        targetWeight: parsedTargetWeight,
        bodyfat: parsedTargetBodyFat,
        goals: selectedGoals,
      });

      Alert.alert(
        'Goals Updated',
        'Your fitness goals have been saved successfully.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      console.error('Error updating goals:', error);
      Alert.alert('Error', 'Failed to update goals. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!profile) return null;

  const primaryGoals = GOAL_OPTIONS.filter(g => ['lose', 'maintain', 'gain', 'recomposition'].includes(g.value));
  const secondaryGoals = GOAL_OPTIONS.filter(g => ['strength', 'endurance', 'powerbuilding', 'bodybuilding'].includes(g.value));

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <LinearGradient
        colors={['#10B981', '#059669']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 12 }]}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Goals</Text>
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
          <Text style={styles.sectionTitle}>Target Metrics</Text>
          
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <View style={styles.inputLabelRow}>
                <Scale size={20} color="#10B981" />
                <Text style={styles.inputLabel}>Goal Weight</Text>
              </View>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  value={targetWeight}
                  onChangeText={setTargetWeight}
                  keyboardType="numeric"
                  placeholder="Enter target weight"
                  placeholderTextColor="#9CA3AF"
                />
                <Text style={styles.inputUnit}>
                  {profile.unitPreference === 'metric' ? 'kg' : 'lb'}
                </Text>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.inputLabelRow}>
                <TrendingUp size={20} color="#10B981" />
                <Text style={styles.inputLabel}>Goal Body Fat %</Text>
              </View>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  value={targetBodyFat}
                  onChangeText={setTargetBodyFat}
                  keyboardType="numeric"
                  placeholder="Enter target body fat %"
                  placeholderTextColor="#9CA3AF"
                />
                <Text style={styles.inputUnit}>%</Text>
              </View>
            </View>

            <View style={styles.infoBox}>
              <Target size={16} color="#10B981" />
              <Text style={styles.infoText}>
                Your target metrics help us adjust your daily calorie and macro goals
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Primary Goals</Text>
          <Text style={styles.sectionDescription}>Choose one or more fitness goals</Text>
          
          <View style={styles.goalsGrid}>
            {primaryGoals.map((goal) => {
              const isSelected = selectedGoals.includes(goal.value);
              return (
                <TouchableOpacity
                  key={goal.value}
                  style={[styles.goalCard, isSelected && styles.goalCardActive]}
                  onPress={() => toggleGoal(goal.value)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.goalEmoji}>{goal.emoji}</Text>
                  <Text style={[styles.goalLabel, isSelected && styles.goalLabelActive]}>
                    {goal.label}
                  </Text>
                  <Text style={[styles.goalDescription, isSelected && styles.goalDescriptionActive]}>
                    {goal.description}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Additional Goals</Text>
          <Text style={styles.sectionDescription}>Optionally select training focus</Text>
          
          <View style={styles.goalsGrid}>
            {secondaryGoals.map((goal) => {
              const isSelected = selectedGoals.includes(goal.value);
              return (
                <TouchableOpacity
                  key={goal.value}
                  style={[styles.goalCard, isSelected && styles.goalCardActive]}
                  onPress={() => toggleGoal(goal.value)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.goalEmoji}>{goal.emoji}</Text>
                  <Text style={[styles.goalLabel, isSelected && styles.goalLabelActive]}>
                    {goal.label}
                  </Text>
                  <Text style={[styles.goalDescription, isSelected && styles.goalDescriptionActive]}>
                    {goal.description}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <TouchableOpacity 
            style={[styles.saveButtonLarge, isSaving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={isSaving}
          >
            <Save size={20} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>{isSaving ? 'Saving...' : 'Save Goals'}</Text>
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
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#6B7280',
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
  inputLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#374151',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#111827',
  },
  inputUnit: {
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#065F46',
    fontWeight: '500' as const,
  },
  goalsGrid: {
    gap: 12,
  },
  goalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  goalCardActive: {
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
  },
  goalEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  goalLabel: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 4,
  },
  goalLabelActive: {
    color: '#065F46',
  },
  goalDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  goalDescriptionActive: {
    color: '#047857',
  },
  saveButtonLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    borderRadius: 16,
    paddingVertical: 18,
    gap: 10,
    shadowColor: '#10B981',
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
