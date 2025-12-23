import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, Stack } from 'expo-router';
import { ArrowLeft, Save, Check, RefreshCw } from 'lucide-react-native';
import { useUser, WeekDay, DaySchedule } from '@/contexts/UserContext';
import { useState, useEffect } from 'react';
import { generateAdaptiveWeeklyPlan } from '@/utils/workoutGenerator';

const GYM_AMENITIES_CATEGORIZED = [
  {
    category: 'Barbells & Weight Plates',
    items: ['Barbell', 'Weight Plates', 'EZ Curl Bar', 'Olympic Barbell', 'Trap Bar']
  },
  {
    category: 'Chest / Triceps / Shoulders',
    items: ['Bench Press', 'Incline Bench', 'Decline Bench', 'Cable Flyes', 'Shoulder Press', 'Dip Station', 'Pec Deck', 'Chest Press Machine']
  },
  {
    category: 'Back / Biceps',
    items: ['Pull-up Bar', 'Lat Pulldown', 'Cable Rows', 'Dumbbells', 'Preacher Curl', 'Back Extension Machine', 'T-Bar Row', 'Face Pull Station']
  },
  {
    category: 'Legs / Glutes',
    items: ['Squat Rack', 'Power Rack', 'Leg Press', 'Hamstring Curl', 'Leg Extension Machine', 'Glute Machine', 'Deadlift Platform', 'Hack Squat', 'Calf Raise Machine', 'Hip Thrust Bench', 'Smith Machine']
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
    items: ['Dumbbells', 'Adjustable Dumbbells', 'Kettlebells', 'Barbell', 'Weight Plates', 'EZ Curl Bar', 'Olympic Barbell']
  },
  {
    category: 'Benches & Racks',
    items: ['Bench Press', 'Adjustable Bench', 'Flat Bench', 'Incline Bench', 'Squat Rack', 'Power Rack', 'Weight Bench with Rack']
  },
  {
    category: 'Resistance Equipment',
    items: ['Resistance Bands', 'Suspension Trainer (TRX)', 'Pull-up Bar', 'Dip Station', 'Power Tower']
  },
  {
    category: 'Cable & Pulley Systems',
    items: ['Cable Rows', 'Cable Flyes', 'Lat Pulldown', 'Face Pull Station']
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

export default function EditEquipmentScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, updateProfile, saveWeeklySchedule } = useUser();
  
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(profile?.selectedAmenities || []);
  const [hasGymMembership, setHasGymMembership] = useState<boolean>(
    profile?.selectedAmenities && profile.selectedAmenities.length > 0
      ? GYM_AMENITIES_CATEGORIZED.some(cat => cat.items.some(item => profile.selectedAmenities?.includes(item)))
      : false
  );
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (profile?.selectedAmenities) {
      setSelectedAmenities(profile.selectedAmenities);
      const hasGymEquipment = GYM_AMENITIES_CATEGORIZED.some(cat => 
        cat.items.some(item => profile.selectedAmenities?.includes(item))
      );
      setHasGymMembership(hasGymEquipment);
    }
  }, [profile?.selectedAmenities]);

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
    } else {
      const newAmenities = [...selectedAmenities];
      items.forEach(item => {
        if (!newAmenities.includes(item)) {
          newAmenities.push(item);
        }
      });
      setSelectedAmenities(newAmenities);
    }
  };

  const isCategoryFullySelected = (items: string[]) => {
    return items.length > 0 && items.every(item => selectedAmenities.includes(item));
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    try {
      await updateProfile({ selectedAmenities });
      
      if (profile) {
        const regeneratedPlan = generateAdaptiveWeeklyPlan({ ...profile, selectedAmenities });
        
        const weekDays: WeekDay[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const updatedSchedule: Record<WeekDay, DaySchedule | null> = {
          Sun: null,
          Mon: null,
          Tue: null,
          Wed: null,
          Thu: null,
          Fri: null,
          Sat: null,
        };
        
        let dayIndex = 0;
        weekDays.forEach((day) => {
          if (dayIndex < regeneratedPlan.length) {
            const workout = regeneratedPlan[dayIndex];
            const getWorkoutType = (dayName: string): string => {
              const lower = dayName.toLowerCase();
              if (lower.includes('push')) return 'push';
              if (lower.includes('pull')) return 'pull';
              if (lower.includes('legs')) return 'legs';
              if (lower.includes('full')) return 'full';
              return '';
            };
            
            updatedSchedule[day] = {
              workoutType: workout.workoutType || getWorkoutType(workout.dayName),
              duration: workout.duration || 60,
              focusMuscles: workout.focusMuscles || [],
              workout: workout,
            };
            dayIndex++;
          }
        });
        
        await saveWeeklySchedule(updatedSchedule);
        console.log('✅ Workout plan regenerated with new equipment');
      }
      
      Alert.alert(
        'Equipment Updated',
        'Your equipment preferences have been saved and workout plans have been regenerated to match your available equipment.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      console.error('Error updating equipment:', error);
      Alert.alert('Error', 'Failed to update equipment. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const currentEquipmentSet = hasGymMembership ? GYM_AMENITIES_CATEGORIZED : HOME_EQUIPMENT_CATEGORIZED;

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
          <Text style={styles.headerTitle}>Edit Equipment</Text>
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
          <Text style={styles.sectionTitle}>Location</Text>
          
          <View style={styles.card}>
            <View style={styles.locationContainer}>
              <TouchableOpacity
                style={[
                  styles.locationButton,
                  hasGymMembership && styles.locationButtonActive
                ]}
                onPress={() => {
                  setHasGymMembership(true);
                  setSelectedAmenities([]);
                }}
              >
                {hasGymMembership && (
                  <View style={styles.checkBadge}>
                    <Check size={16} color="#FFFFFF" />
                  </View>
                )}
                <Text style={[
                  styles.locationButtonText,
                  hasGymMembership && styles.locationButtonTextActive
                ]}>
                  🏋️ Gym Access
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.locationButton,
                  !hasGymMembership && styles.locationButtonActive
                ]}
                onPress={() => {
                  setHasGymMembership(false);
                  setSelectedAmenities([]);
                }}
              >
                {!hasGymMembership && (
                  <View style={styles.checkBadge}>
                    <Check size={16} color="#FFFFFF" />
                  </View>
                )}
                <Text style={[
                  styles.locationButtonText,
                  !hasGymMembership && styles.locationButtonTextActive
                ]}>
                  🏠 Home Workout
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {hasGymMembership ? 'Available Gym Equipment' : 'Available Home Equipment'}
            </Text>
            <Text style={styles.selectedCount}>
              {selectedAmenities.length} selected
            </Text>
          </View>
          
          <View style={styles.card}>
            {selectedAmenities.length === 0 && (
              <View style={styles.bodyweightNotice}>
                <Text style={styles.bodyweightNoticeText}>
                  💪 No equipment selected - workouts will be bodyweight only
                </Text>
              </View>
            )}
            
            {currentEquipmentSet.map((categoryGroup, catIndex) => {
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
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.infoBox}>
            <RefreshCw size={16} color="#8B5CF6" />
            <Text style={styles.infoText}>
              Saving will automatically regenerate your workout plans to match your available equipment
            </Text>
          </View>
          
          <TouchableOpacity 
            style={[styles.saveButtonLarge, isSaving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={isSaving}
          >
            <Save size={20} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>{isSaving ? 'Saving...' : 'Save & Regenerate Plans'}</Text>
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
  },
  selectedCount: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#8B5CF6',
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
  locationContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  locationButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    position: 'relative' as const,
  },
  locationButtonActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F5F3FF',
  },
  locationButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  locationButtonTextActive: {
    color: '#8B5CF6',
  },
  checkBadge: {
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
  bodyweightNotice: {
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  bodyweightNoticeText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#166534',
    textAlign: 'center',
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
  checkIcon: {
    marginRight: 4,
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
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F3FF',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    marginBottom: 16,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#6D28D9',
    fontWeight: '500' as const,
  },
});
