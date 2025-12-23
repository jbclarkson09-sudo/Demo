import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Dumbbell, Clock, Target, X, RefreshCw, Repeat, ChevronDown, ChevronUp, Info, Shuffle, Calendar, Edit, HelpCircle } from 'lucide-react-native';
import { useUser, WeekDay, DaySchedule } from '@/contexts/UserContext';
import { useState, useEffect, useMemo } from 'react';
import { generateAdaptiveWorkoutPlan } from '@/utils/adaptivePlans';
import { regenerateWorkoutWithFocus, generateAdaptiveWeeklyPlan } from '@/utils/workoutGenerator';
import { WorkoutPlan, Exercise, WorkoutDay } from '@/types/user';
import ExerciseLearnModal from '@/components/ExerciseLearnModal';
import { findExerciseByName, ExerciseInstruction } from '@/mocks/exerciseInstructions';

const EXERCISE_ALTERNATIVES: Record<string, string[]> = {
  'Barbell Bench Press': ['Dumbbell Bench Press', 'Machine Chest Press', 'Push-ups'],
  'Incline Barbell Bench Press': ['Incline Dumbbell Press', 'Incline Machine Press', 'Incline Push-ups'],
  'Squats': ['Front Squats', 'Goblet Squats', 'Leg Press', 'Bulgarian Split Squats'],
  'Barbell Back Squats': ['Front Squats', 'Goblet Squats', 'Leg Press'],
  'Deadlifts': ['Romanian Deadlifts', 'Trap Bar Deadlifts', 'Sumo Deadlifts'],
  'Conventional Deadlifts': ['Romanian Deadlifts', 'Trap Bar Deadlifts', 'Sumo Deadlifts'],
  'Pull-ups': ['Lat Pulldowns', 'Assisted Pull-ups', 'Chin-ups'],
  'Wide-Grip Pull-ups': ['Close-Grip Chin-ups', 'Lat Pulldowns', 'Assisted Pull-ups'],
  'Barbell Rows': ['Dumbbell Rows', 'Cable Rows', 'T-Bar Rows', 'Chest-Supported Rows'],
  'Overhead Press': ['Dumbbell Shoulder Press', 'Machine Shoulder Press', 'Arnold Press'],
  'Overhead Barbell Press': ['Dumbbell Shoulder Press', 'Machine Shoulder Press', 'Arnold Press'],
  'Leg Press': ['Squats', 'Hack Squats', 'Bulgarian Split Squats'],
  'Leg Curls': ['Romanian Deadlifts', 'Nordic Curls', 'Good Mornings'],
  'Dips': ['Close-Grip Bench Press', 'Tricep Pushdowns', 'Overhead Extensions'],
};

const MUSCLE_FOCUS_OPTIONS: Record<string, string[]> = {
  push: ['Chest', 'Shoulders', 'Triceps'],
  pull: ['Back', 'Rear Delts', 'Biceps'],
  legs: ['Quads', 'Hamstrings', 'Glutes', 'Calves'],
  chest: ['Chest', 'Triceps'],
  back: ['Back', 'Biceps'],
  shoulders: ['Shoulders', 'Traps'],
  arms: ['Biceps', 'Triceps', 'Forearms'],
  upper: ['Chest', 'Back', 'Shoulders', 'Arms'],
  lower: ['Quads', 'Hamstrings', 'Glutes', 'Calves'],
  full: ['Full Body'],
};

const DURATION_OPTIONS = [30, 45, 60, 90];

export default function WorkoutsScreen() {
  const { profile, weeklySchedule, updateDaySchedule, saveWeeklySchedule } = useUser();
  const insets = useSafeAreaInsets();
  const [expandedPlan, setExpandedPlan] = useState<WeekDay | null>(null);
  const [adaptivePlan, setAdaptivePlan] = useState<WorkoutPlan | null>(null);
  const [showWeekView, setShowWeekView] = useState(false);
  const [swapModalVisible, setSwapModalVisible] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<{ workout: WorkoutDay; exerciseIndex: number; exercise: Exercise; day: WeekDay } | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [showDayAssignModal, setShowDayAssignModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState<WeekDay | null>(null);
  const [expandedDayDetails, setExpandedDayDetails] = useState<WeekDay | null>(null);
  const [showDurationModal, setShowDurationModal] = useState(false);
  const [customDuration, setCustomDuration] = useState('');
  const [showInfoTooltip, setShowInfoTooltip] = useState(false);
  const [showWorkoutScienceModal, setShowWorkoutScienceModal] = useState(false);
  const [showDurationWarningModal, setShowDurationWarningModal] = useState(false);
  const [pendingDurationUpdate, setPendingDurationUpdate] = useState<{ day: WeekDay; duration: number } | null>(null);
  const [showSingleMuscleWarningModal, setShowSingleMuscleWarningModal] = useState(false);
  const [pendingSingleMuscleUpdate, setPendingSingleMuscleUpdate] = useState<{ day: WeekDay; duration: number } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [learnModalVisible, setLearnModalVisible] = useState(false);
  const [selectedLearnExercise, setSelectedLearnExercise] = useState<ExerciseInstruction | null>(null);

  useEffect(() => {
    if (profile) {
      const plan = generateAdaptiveWorkoutPlan(profile);
      setAdaptivePlan(plan);
      
      const hasSchedule = Object.values(weeklySchedule).some(day => day !== null);
      if (!hasSchedule) {
        const workoutDays = plan.days.filter(d => d.exercises.length > 0);
        let dayIndex = 0;
        const weekDays: WeekDay[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        
        weekDays.forEach((day, i) => {
          if (dayIndex < workoutDays.length) {
            const workout = workoutDays[dayIndex];
            const workoutType = getWorkoutTypeFromDayName(workout.dayName);
            updateDaySchedule(day, {
              workoutType,
              duration: 60,
              focusMuscles: [],
              workout: workout,
            });
            dayIndex++;
          }
        });
      }
    }
  }, [profile, weeklySchedule, updateDaySchedule]);
  
  const getWorkoutTypeFromDayName = (dayName: string): string => {
    const lower = dayName.toLowerCase();
    if (lower.includes('push')) return 'push';
    if (lower.includes('pull')) return 'pull';
    if (lower.includes('legs') || lower.includes('lower')) return 'legs';
    if (lower.includes('chest')) return 'chest';
    if (lower.includes('back')) return 'back';
    if (lower.includes('shoulders')) return 'shoulders';
    if (lower.includes('arms')) return 'arms';
    if (lower.includes('upper')) return 'upper';
    if (lower.includes('full')) return 'full';
    return '';
  };
  
  const handleSwapExercise = (day: WeekDay, exerciseIndex: number, exercise: Exercise) => {
    const daySchedule = weeklySchedule[day];
    if (!daySchedule?.workout) return;
    
    setSelectedExercise({ workout: daySchedule.workout, exerciseIndex, exercise, day });
    setSwapModalVisible(true);
  };
  
  const handleSelectAlternative = (alternative: string) => {
    if (!selectedExercise) return;
    
    const { workout, exerciseIndex, day } = selectedExercise;
    const updatedExercises = [...workout.exercises];
    
    updatedExercises[exerciseIndex] = {
      ...updatedExercises[exerciseIndex],
      name: alternative,
    };
    
    const updatedWorkout: WorkoutDay = {
      ...workout,
      exercises: updatedExercises,
    };
    
    const daySchedule = weeklySchedule[day];
    if (daySchedule) {
      updateDaySchedule(day, {
        ...daySchedule,
        workout: updatedWorkout,
      });
    }
    
    setSwapModalVisible(false);
    setSelectedExercise(null);
  };

  const handleDayPress = (day: WeekDay) => {
    if (editMode) {
      setSelectedDay(day);
      setShowDayAssignModal(true);
    }
  };

  const handleAssignWorkout = (workout: WorkoutDay | null) => {
    if (!selectedDay) return;
    
    if (workout === null) {
      updateDaySchedule(selectedDay, null);
    } else {
      const workoutType = getWorkoutTypeFromDayName(workout.dayName);
      updateDaySchedule(selectedDay, {
        workoutType,
        duration: 60,
        focusMuscles: [],
        workout: workout,
      });
    }
    
    setShowDayAssignModal(false);
    setSelectedDay(null);
  };

  const handleToggleDayDetails = (day: WeekDay) => {
    setExpandedDayDetails(prev => prev === day ? null : day);
  };

  const [lastRandomizeTime, setLastRandomizeTime] = useState(0);
  const [isRandomizing, setIsRandomizing] = useState(false);

  const handleRandomizeWorkout = () => {
    if (!profile) return;
    
    const now = Date.now();
    const timeSinceLastRandomize = now - lastRandomizeTime;
    if (timeSinceLastRandomize < 1500) {
      console.log('⚠️ Throttled: Please wait before randomizing again');
      return;
    }
    setLastRandomizeTime(now);
    setIsRandomizing(true);
    
    const randomSeed = Date.now();
    const workoutDays = generateAdaptiveWeeklyPlan(profile);
    
    let dayIndex = 0;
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
    
    weekDays.forEach((day) => {
      if (dayIndex < workoutDays.length) {
        const workout = workoutDays[dayIndex];
        const workoutType = workout.workoutType || getWorkoutTypeFromDayName(workout.dayName);
        updatedSchedule[day] = {
          workoutType,
          duration: workout.duration || 60,
          focusMuscles: workout.focusMuscles || [],
          workout: workout,
        };
        dayIndex++;
      } else {
        updatedSchedule[day] = null;
      }
    });
    
    saveWeeklySchedule(updatedSchedule);
    console.log('Generated new adaptive workout plan with seed:', randomSeed);
    
    setTimeout(() => {
      setIsRandomizing(false);
    }, 500);
  };

  const handleUpdateDuration = (day: WeekDay, duration: number) => {
    const daySchedule = weeklySchedule[day];
    
    if (duration > 90) {
      setPendingDurationUpdate({ day, duration });
      setShowDurationWarningModal(true);
      return;
    }
    
    const workoutType = daySchedule?.workoutType;
    const isSingleMuscle = workoutType && ['chest', 'back', 'shoulders', 'arms'].includes(workoutType);
    
    if (duration > 45 && isSingleMuscle) {
      setPendingSingleMuscleUpdate({ day, duration });
      setShowSingleMuscleWarningModal(true);
      return;
    }
    
    applyDurationUpdate(day, duration);
  };
  
  const applyDurationUpdate = (day: WeekDay, duration: number) => {
    const daySchedule = weeklySchedule[day];
    if (!daySchedule || !profile) return;
    
    const workoutType = (daySchedule.workout?.workoutType || daySchedule.workoutType) as 'push' | 'pull' | 'legs' | 'full';
    const regeneratedWorkout = regenerateWorkoutWithFocus(
      profile,
      workoutType,
      duration,
      daySchedule.focusMuscles
    );
    
    updateDaySchedule(day, {
      ...daySchedule,
      duration,
      workout: regeneratedWorkout,
    });
    
    console.log(`Regenerated ${workoutType} workout for ${day} with ${duration} min duration`);
  };
  
  const handleConfirmDurationWarning = () => {
    if (pendingDurationUpdate) {
      applyDurationUpdate(pendingDurationUpdate.day, pendingDurationUpdate.duration);
    }
    setShowDurationWarningModal(false);
    setPendingDurationUpdate(null);
  };
  
  const handleConfirmSingleMuscleWarning = () => {
    if (pendingSingleMuscleUpdate) {
      applyDurationUpdate(pendingSingleMuscleUpdate.day, pendingSingleMuscleUpdate.duration);
    }
    setShowSingleMuscleWarningModal(false);
    setPendingSingleMuscleUpdate(null);
  };

  const handleToggleFocusMuscle = (day: WeekDay, muscle: string) => {
    const daySchedule = weeklySchedule[day];
    if (!daySchedule || !profile) return;
    
    const currentMuscles = daySchedule.focusMuscles;
    const newMuscles = currentMuscles.includes(muscle)
      ? currentMuscles.filter(m => m !== muscle)
      : [...currentMuscles, muscle];
    
    const workoutType = (daySchedule.workout?.workoutType || daySchedule.workoutType) as 'push' | 'pull' | 'legs' | 'full';
    const regeneratedWorkout = regenerateWorkoutWithFocus(
      profile,
      workoutType,
      daySchedule.duration,
      newMuscles
    );
    
    updateDaySchedule(day, {
      ...daySchedule,
      focusMuscles: newMuscles,
      workout: regeneratedWorkout,
    });
    
    console.log(`Regenerated ${workoutType} workout for ${day} with focus:`, newMuscles);
  };
  
  const weekDays: WeekDay[] = useMemo(() => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], []);
  
  const scheduledWorkouts = useMemo(() => {
    return weekDays.map(day => weeklySchedule[day]);
  }, [weeklySchedule, weekDays]);

  const onRefresh = async () => {
    setRefreshing(true);
    if (profile) {
      const plan = generateAdaptiveWorkoutPlan(profile);
      setAdaptivePlan(plan);
    }
    setRefreshing(false);
  };

  const handleLearnExercise = (exerciseName: string) => {
    const instruction = findExerciseByName(exerciseName);
    if (instruction) {
      setSelectedLearnExercise(instruction);
      setLearnModalVisible(true);
    } else {
      console.log(`⚠️ Exercise not found in library: ${exerciseName}`);
    }
  };

  if (!profile || !adaptivePlan) return null;

  const allWorkouts = [...adaptivePlan.days.filter(d => d.exercises.length > 0)];

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#8B5CF6', '#7C3AED']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 20 }]}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerTitleContainer}>
            <View style={styles.headerTitleRow}>
              <Text style={styles.headerTitle}>Your Workout Plan</Text>
              <TouchableOpacity
                onPress={() => setShowWorkoutScienceModal(true)}
                style={styles.headerInfoIcon}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Info size={22} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <Text style={styles.headerSubtitle}>Personalized for your goals</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.disclaimerBanner}>
        <Text style={styles.disclaimerText}>
          ⚠️ <Text style={styles.disclaimerBold}>Health & Safety Notice:</Text> If you have medical conditions, injuries, or are on medication that could make exercise unsafe, consult a healthcare professional before training. This app is not a medical device.
        </Text>
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#8B5CF6"
            colors={['#8B5CF6']}
          />
        }
      >
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity
            style={styles.customizeButton}
            onPress={() => setShowWeekView(!showWeekView)}
            activeOpacity={0.7}
          >
            {showWeekView ? (
              <>
                <Dumbbell size={18} color="#8B5CF6" />
                <Text style={styles.customizeButtonText}>View Plan</Text>
              </>
            ) : (
              <>
                <Calendar size={18} color="#8B5CF6" />
                <Text style={styles.customizeButtonText}>Customize My Plan</Text>
                <TouchableOpacity
                  onPress={() => setShowInfoTooltip(!showInfoTooltip)}
                  style={styles.infoIconContainer}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Info size={16} color="#8B5CF6" />
                </TouchableOpacity>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.randomizeButton, isRandomizing && styles.randomizeButtonDisabled]}
            onPress={handleRandomizeWorkout}
            activeOpacity={0.7}
            disabled={isRandomizing}
          >
            <Shuffle size={18} color="#FFFFFF" />
            <Text style={styles.randomizeButtonText}>{isRandomizing ? 'Generating...' : 'Surprise Me'}</Text>
          </TouchableOpacity>
        </View>

        {showInfoTooltip && (
          <View style={styles.tooltipCard}>
            <Text style={styles.tooltipText}>
              Customize your plan by choosing which muscle groups to train, how long to train, and what your focus is.
            </Text>
          </View>
        )}

        {showWeekView ? (
          <View style={styles.section}>
            <View style={styles.calendarHeader}>
              <Text style={styles.calendarTitle}>Weekly Schedule</Text>
              <TouchableOpacity
                style={styles.editModeButton}
                onPress={() => setEditMode(!editMode)}
                activeOpacity={0.7}
              >
                <Edit size={16} color={editMode ? '#FFFFFF' : '#8B5CF6'} />
                <Text style={[styles.editModeText, editMode && styles.editModeTextActive]}>
                  {editMode ? 'Done' : 'Edit'}
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.weekScrollView}>
              <View style={styles.weekGrid}>
                {weekDays.map((day, index) => {
                  const daySchedule = scheduledWorkouts[index];
                  const isRestDay = !daySchedule || !daySchedule.workout;
                  const workoutType = daySchedule?.workoutType || '';
                  const isExpanded = expandedDayDetails === day;
                  const focusMuscleOptions = workoutType ? MUSCLE_FOCUS_OPTIONS[workoutType] || [] : [];
                  
                  return (
                    <View key={day} style={styles.dayCard}>
                      <TouchableOpacity
                        onPress={() => handleDayPress(day)}
                        activeOpacity={editMode ? 0.7 : 1}
                        disabled={!editMode}
                      >
                        <Text style={styles.dayLabel}>{day}</Text>
                        <View style={[
                          styles.dayContent,
                          isRestDay && styles.restDayContent,
                          editMode && styles.dayContentEditable
                        ]}>
                          {isRestDay ? (
                            <Text style={styles.restDayText}>Rest</Text>
                          ) : (daySchedule && daySchedule.workout && (
                            <>
                              <Text style={styles.dayWorkoutName} numberOfLines={2}>
                                {daySchedule.workout.dayName.split('•')[0].trim()}
                              </Text>
                              <Text style={styles.dayExerciseCount}>
                                {daySchedule.workout.exercises.length} exercises
                              </Text>
                              <View style={styles.dayMetaRow}>
                                <Clock size={10} color="#9CA3AF" />
                                <Text style={styles.dayMetaText}>{daySchedule.duration} min</Text>
                              </View>
                              {daySchedule.focusMuscles.length > 0 && (
                                <Text style={styles.dayFocusText} numberOfLines={1}>
                                  Focus: {daySchedule.focusMuscles.join(', ')}
                                </Text>
                              )}
                            </>
                          ))}
                        </View>
                        {editMode && (
                          <View style={styles.editIndicator}>
                            <Edit size={12} color="#8B5CF6" />
                          </View>
                        )}
                      </TouchableOpacity>
                      
                      {!isRestDay && (
                        <TouchableOpacity
                          style={styles.expandButton}
                          onPress={() => handleToggleDayDetails(day)}
                          activeOpacity={0.7}
                        >
                          <Text style={styles.expandButtonText}>
                            {isExpanded ? 'Collapse' : 'Customize'}
                          </Text>
                          {isExpanded ? (
                            <ChevronUp size={14} color="#8B5CF6" />
                          ) : (
                            <ChevronDown size={14} color="#8B5CF6" />
                          )}
                        </TouchableOpacity>
                      )}

                      {isExpanded && !isRestDay && daySchedule && (
                        <View style={styles.dayDetailsPanel}>
                          <Text style={styles.detailsLabel}>Duration</Text>
                          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.durationOptions}>
                            {DURATION_OPTIONS.map(dur => (
                              <TouchableOpacity
                                key={dur}
                                style={[
                                  styles.durationOption,
                                  daySchedule.duration === dur && styles.durationOptionActive
                                ]}
                                onPress={() => handleUpdateDuration(day, dur)}
                                activeOpacity={0.7}
                              >
                                <Text style={[
                                  styles.durationOptionText,
                                  daySchedule.duration === dur && styles.durationOptionTextActive
                                ]}>
                                  {dur} min
                                </Text>
                              </TouchableOpacity>
                            ))}
                            <TouchableOpacity
                              style={styles.durationOption}
                              onPress={() => {
                                setSelectedDay(day);
                                setShowDurationModal(true);
                              }}
                              activeOpacity={0.7}
                            >
                              <Text style={styles.durationOptionText}>Custom</Text>
                            </TouchableOpacity>
                          </ScrollView>

                          {focusMuscleOptions.length > 0 && (
                            <>
                              <Text style={styles.detailsLabel}>Focus Muscles</Text>
                              <View style={styles.focusMuscleOptions}>
                                {focusMuscleOptions.map(muscle => (
                                  <TouchableOpacity
                                    key={muscle}
                                    style={[
                                      styles.focusMuscleChip,
                                      daySchedule.focusMuscles.includes(muscle) && styles.focusMuscleChipActive
                                    ]}
                                    onPress={() => handleToggleFocusMuscle(day, muscle)}
                                    activeOpacity={0.7}
                                  >
                                    <Text style={[
                                      styles.focusMuscleChipText,
                                      daySchedule.focusMuscles.includes(muscle) && styles.focusMuscleChipTextActive
                                    ]}>
                                      {muscle}
                                    </Text>
                                  </TouchableOpacity>
                                ))}
                              </View>
                            </>
                          )}
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        ) : null}
        
        <View style={styles.section}>
          <View style={styles.planHeader}>
            <View style={styles.planIcon}>
              <Dumbbell size={32} color="#8B5CF6" />
            </View>
            <View style={styles.planInfo}>
              <Text style={styles.planName}>{adaptivePlan.name}</Text>
              <Text style={styles.planDescription}>{adaptivePlan.description}</Text>
              <View style={styles.planMeta}>
                <View style={styles.metaItem}>
                  <Target size={14} color="#6B7280" />
                  <Text style={styles.metaText}>{'beginner'}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Clock size={14} color="#6B7280" />
                  <Text style={styles.metaText}>{profile.daysPerWeek} days/week</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.workoutsList}>
            {weekDays.map((day) => {
              const daySchedule = weeklySchedule[day];
              if (!daySchedule?.workout) return null;
              
              const workout = daySchedule.workout;
              const isExpanded = expandedPlan === day;
              
              return (
                <View key={day} style={styles.workoutCard}>
                  <TouchableOpacity
                    onPress={() => setExpandedPlan(isExpanded ? null : day)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.workoutCardHeader}>
                      <View>
                        <Text style={styles.workoutDayTitle}>{day} — {workout.dayName}</Text>
                        <Text style={styles.exerciseCount}>{workout.exercises.length} exercises • {daySchedule.duration} min</Text>
                      </View>
                    </View>
                  </TouchableOpacity>

                  {isExpanded && (
                    <View style={styles.exercisesList}>
                      {workout.exercises.map((exercise, eIndex) => (
                        <View key={eIndex} style={styles.exerciseRow}>
                          <View style={styles.exerciseNumber}>
                            <Text style={styles.exerciseNumberText}>{eIndex + 1}</Text>
                          </View>
                          <View style={styles.exerciseInfo}>
                            <View style={styles.exerciseNameRow}>
                              <Text style={styles.exerciseName}>{exercise.name}</Text>
                              <View style={styles.exerciseActions}>
                                {findExerciseByName(exercise.name) && (
                                  <TouchableOpacity
                                    onPress={() => handleLearnExercise(exercise.name)}
                                    style={styles.learnButton}
                                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                  >
                                    <HelpCircle size={18} color="#3B82F6" />
                                  </TouchableOpacity>
                                )}
                                {EXERCISE_ALTERNATIVES[exercise.name] && (
                                  <TouchableOpacity
                                    onPress={() => handleSwapExercise(day, eIndex, exercise)}
                                    style={styles.swapButton}
                                  >
                                    <Repeat size={16} color="#8B5CF6" />
                                  </TouchableOpacity>
                                )}
                              </View>
                            </View>
                            <Text style={styles.exerciseDetails}>
                              {exercise.sets} sets × {exercise.reps} • Rest: {exercise.rest}
                            </Text>
                            {exercise.notes && (
                              <Text style={styles.exerciseNotes}>{exercise.notes}</Text>
                            )}
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              );
            })}
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>📊 Plan Adapts To:</Text>
            <View style={styles.infoList}>
              {profile.metabolism !== 'average' && (
                <Text style={styles.infoItem}>• Your {profile.metabolism} metabolism</Text>
              )}
              {profile.selectedAmenities && profile.selectedAmenities.length > 0 ? (
                <Text style={styles.infoItem}>• Your gym equipment ({profile.selectedAmenities.length} items)</Text>
              ) : (
                <Text style={styles.infoItem}>• Home workout options</Text>
              )}
              {profile.medicalConditions && profile.medicalConditions.length > 0 && (
                <Text style={styles.infoItem}>• Medical considerations</Text>
              )}
              {profile.favoriteLift && (
                <Text style={styles.infoItem}>• Focus on {profile.favoriteLift}</Text>
              )}
              <Text style={styles.infoItem}>• {profile.daysPerWeek} days per week training</Text>
            </View>
          </View>
        </View>
      </ScrollView>
      
      <Modal
        visible={swapModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setSwapModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Alternative</Text>
              <TouchableOpacity onPress={() => setSwapModalVisible(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalSubtitle}>
              Alternatives for: {selectedExercise?.exercise.name}
            </Text>
            
            <ScrollView style={styles.alternativesList}>
              {selectedExercise && EXERCISE_ALTERNATIVES[selectedExercise.exercise.name]?.map((alt, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.alternativeItem}
                  onPress={() => handleSelectAlternative(alt)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.alternativeText}>{alt}</Text>
                  <RefreshCw size={16} color="#8B5CF6" />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDayAssignModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowDayAssignModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Assign Workout to {selectedDay}</Text>
              <TouchableOpacity onPress={() => setShowDayAssignModal(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.alternativesList}>
              <TouchableOpacity
                style={styles.alternativeItem}
                onPress={() => handleAssignWorkout(null)}
                activeOpacity={0.7}
              >
                <Text style={styles.alternativeText}>Rest Day</Text>
              </TouchableOpacity>
              
              {allWorkouts.map((workout, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.alternativeItem}
                  onPress={() => handleAssignWorkout(workout)}
                  activeOpacity={0.7}
                >
                  <View style={styles.workoutAssignContent}>
                    <Text style={styles.alternativeText}>
                      {workout.dayName.split('•')[0].trim()}
                    </Text>
                    <Text style={styles.workoutAssignSubtext}>
                      {workout.exercises.length} exercises
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDurationModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowDurationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Custom Duration</Text>
              <TouchableOpacity onPress={() => setShowDurationModal(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Duration (minutes)</Text>
              <TextInput
                style={styles.input}
                value={customDuration}
                onChangeText={setCustomDuration}
                placeholder="e.g., 75"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                returnKeyType="done"
                blurOnSubmit={true}
                onSubmitEditing={() => {
                  const duration = parseInt(customDuration);
                  if (selectedDay && !isNaN(duration) && duration > 0) {
                    setShowDurationModal(false);
                    setCustomDuration('');
                    handleUpdateDuration(selectedDay, duration);
                  }
                }}
              />
            </View>

            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => {
                  setShowDurationModal(false);
                  setCustomDuration('');
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.modalCancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.createButton, styles.modalConfirmButton, !customDuration.trim() && styles.createButtonDisabled]}
                onPress={() => {
                  const duration = parseInt(customDuration);
                  if (selectedDay && !isNaN(duration) && duration > 0) {
                    setShowDurationModal(false);
                    setCustomDuration('');
                    handleUpdateDuration(selectedDay, duration);
                  }
                }}
                disabled={!customDuration.trim()}
                activeOpacity={0.7}
              >
                <Text style={styles.createButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showWorkoutScienceModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowWorkoutScienceModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.scienceModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Why These Workouts?</Text>
              <TouchableOpacity onPress={() => setShowWorkoutScienceModal(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.scienceContent} showsVerticalScrollIndicator={false}>
              <Text style={styles.scienceMainTitle}>Why These Workouts Are Chosen for You</Text>
              
              <Text style={styles.scienceText}>
                This app builds every workout using principles proven through sports science and strength research:
              </Text>

              <View style={styles.scienceBulletPoint}>
                <Text style={styles.bulletDot}>•</Text>
                <View style={styles.bulletContent}>
                  <Text style={styles.bulletTitle}>Progressive overload:</Text>
                  <Text style={styles.bulletText}>
                    Your muscles grow when they&apos;re gradually challenged, not shocked at random.
                  </Text>
                </View>
              </View>

              <View style={styles.scienceBulletPoint}>
                <Text style={styles.bulletDot}>•</Text>
                <View style={styles.bulletContent}>
                  <Text style={styles.bulletTitle}>Recovery balance:</Text>
                  <Text style={styles.bulletText}>
                    Your plan gives enough rest between sessions for the muscle to rebuild stronger.
                  </Text>
                </View>
              </View>

              <View style={styles.scienceBulletPoint}>
                <Text style={styles.bulletDot}>•</Text>
                <View style={styles.bulletContent}>
                  <Text style={styles.bulletTitle}>Volume control:</Text>
                  <Text style={styles.bulletText}>
                    You get just the right number of sets and reps for your specific goal — whether fat loss, muscle growth, or power.
                  </Text>
                </View>
              </View>

              <View style={styles.scienceBulletPoint}>
                <Text style={styles.bulletDot}>•</Text>
                <View style={styles.bulletContent}>
                  <Text style={styles.bulletTitle}>Focus targeting:</Text>
                  <Text style={styles.bulletText}>
                    When you choose a specific muscle or area, the app structures your routine to give it priority while still balancing supporting muscles for proper form and recovery.
                  </Text>
                </View>
              </View>

              <View style={styles.scienceBulletPoint}>
                <Text style={styles.bulletDot}>•</Text>
                <View style={styles.bulletContent}>
                  <Text style={styles.bulletTitle}>Real-time adaptation:</Text>
                  <Text style={styles.bulletText}>
                    Each plan adjusts automatically based on your preferences, experience, and total workout time — so every session stays efficient and safe.
                  </Text>
                </View>
              </View>

              <View style={styles.scienceDivider} />

              <Text style={styles.scienceText}>
                These workouts aren&apos;t random — they&apos;re structured to give you maximum results with minimum wasted effort.
              </Text>

              <View style={styles.scienceBottomCard}>
                <Text style={styles.scienceBottomIcon}>💡</Text>
                <Text style={styles.scienceBottomText}>
                  This plan is designed using evidence-based training — the same principles used by athletes and strength coaches worldwide.
                </Text>
              </View>
            </ScrollView>

            <TouchableOpacity
              style={styles.scienceCloseButton}
              onPress={() => setShowWorkoutScienceModal(false)}
              activeOpacity={0.7}
            >
              <Text style={styles.scienceCloseButtonText}>Got It</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDurationWarningModal}
        animationType="fade"
        transparent
        onRequestClose={() => setShowDurationWarningModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.warningModalContent}>
            <View style={styles.warningIcon}>
              <Info size={32} color="#F59E0B" />
            </View>
            
            <Text style={styles.warningTitle}>Extended Session Warning</Text>
            <Text style={styles.warningMessage}>
              Workouts over 90 minutes can reduce recovery efficiency. Consider splitting this into multiple sessions for better results.
            </Text>
            
            <View style={styles.warningActions}>
              <TouchableOpacity
                style={styles.warningCancelButton}
                onPress={() => {
                  setShowDurationWarningModal(false);
                  setPendingDurationUpdate(null);
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.warningCancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.warningConfirmButton}
                onPress={handleConfirmDurationWarning}
                activeOpacity={0.7}
              >
                <Text style={styles.warningConfirmButtonText}>Continue Anyway</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showSingleMuscleWarningModal}
        animationType="fade"
        transparent
        onRequestClose={() => setShowSingleMuscleWarningModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.warningModalContent}>
            <View style={styles.warningIcon}>
              <Info size={32} color="#F59E0B" />
            </View>
            
            <Text style={styles.warningTitle}>Long Single-Muscle Session</Text>
            <Text style={styles.warningMessage}>
              Sessions longer than 45 minutes on a single muscle group can compromise recovery and efficiency. Consider splitting volume across multiple days or add conditioning.
            </Text>
            
            <View style={styles.warningActions}>
              <TouchableOpacity
                style={styles.warningCancelButton}
                onPress={() => {
                  setShowSingleMuscleWarningModal(false);
                  setPendingSingleMuscleUpdate(null);
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.warningCancelButtonText}>Adjust Time</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.warningConfirmButton}
                onPress={handleConfirmSingleMuscleWarning}
                activeOpacity={0.7}
              >
                <Text style={styles.warningConfirmButtonText}>Proceed Anyway</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <ExerciseLearnModal
        visible={learnModalVisible}
        exercise={selectedLearnExercise}
        onClose={() => setLearnModalVisible(false)}
      />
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
  headerTitle: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#DDD6FE',
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 24,
  },
  planHeader: {
    flexDirection: 'row',
    gap: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  planIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 6,
    lineHeight: 26,
  },
  planDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 10,
    lineHeight: 20,
  },
  planMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    color: '#6B7280',
    textTransform: 'capitalize' as const,
  },
  workoutsList: {
    gap: 12,
    marginBottom: 24,
  },
  workoutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  workoutCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  workoutDayTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#8B5CF6',
    marginBottom: 4,
  },
  exerciseCount: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  exercisesList: {
    marginTop: 16,
    gap: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  exerciseRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  exerciseNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseNumberText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#8B5CF6',
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 4,
  },
  exerciseDetails: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 2,
  },
  exerciseNotes: {
    fontSize: 12,
    color: '#9CA3AF',
    fontStyle: 'italic' as const,
  },
  infoBox: {
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#92400E',
    marginBottom: 12,
  },
  infoList: {
    gap: 6,
  },
  infoItem: {
    fontSize: 14,
    color: '#78350F',
    lineHeight: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  calendarTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
  },
  editModeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F5F3FF',
  },
  editModeText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#8B5CF6',
  },
  editModeTextActive: {
    color: '#FFFFFF',
  },
  weekScrollView: {
    marginBottom: 20,
  },
  weekGrid: {
    flexDirection: 'row',
    gap: 12,
    paddingRight: 24,
  },
  dayCard: {
    width: 150,
    position: 'relative' as const,
  },
  dayLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6B7280',
    marginBottom: 10,
    textAlign: 'center' as const,
  },
  dayContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    minHeight: 110,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    justifyContent: 'center',
  },
  restDayContent: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed' as const,
  },
  dayContentEditable: {
    borderWidth: 2,
    borderColor: '#DDD6FE',
  },
  restDayText: {
    fontSize: 13,
    color: '#9CA3AF',
    textAlign: 'center' as const,
  },
  dayWorkoutName: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#8B5CF6',
    marginBottom: 6,
    textAlign: 'center' as const,
    lineHeight: 18,
  },
  dayExerciseCount: {
    fontSize: 11,
    color: '#9CA3AF',
    textAlign: 'center' as const,
    marginBottom: 4,
  },
  dayMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 2,
  },
  dayMetaText: {
    fontSize: 10,
    color: '#9CA3AF',
  },
  dayFocusText: {
    fontSize: 10,
    color: '#8B5CF6',
    marginTop: 4,
    textAlign: 'center' as const,
  },
  editIndicator: {
    position: 'absolute' as const,
    top: 32,
    right: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#F5F3FF',
    borderRadius: 8,
  },
  expandButtonText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#8B5CF6',
  },
  dayDetailsPanel: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  detailsLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 8,
  },
  durationOptions: {
    marginBottom: 12,
  },
  durationOption: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  durationOptionActive: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  durationOptionText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  durationOptionTextActive: {
    color: '#FFFFFF',
  },
  focusMuscleOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  focusMuscleChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  focusMuscleChipActive: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  focusMuscleChipText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  focusMuscleChipTextActive: {
    color: '#FFFFFF',
  },
  exerciseNameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  exerciseActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  learnButton: {
    padding: 4,
  },
  swapButton: {
    padding: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 24,
    paddingBottom: 40,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#111827',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  alternativesList: {
    paddingHorizontal: 24,
  },
  alternativeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  alternativeText: {
    fontSize: 16,
    fontWeight: '500' as const,
    color: '#111827',
  },
  workoutAssignContent: {
    flex: 1,
  },
  workoutAssignSubtext: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  inputGroup: {
    marginBottom: 24,
    paddingHorizontal: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    color: '#111827',
  },
  createButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 24,
  },
  modalButtonRow: {
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: 24,
    marginTop: 24,
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  modalCancelButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  modalConfirmButton: {
    flex: 1,
    marginHorizontal: 0,
  },
  createButtonDisabled: {
    opacity: 0.5,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  headerTitleContainer: {
    flex: 1,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  customizeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#F5F3FF',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: '#DDD6FE',
    position: 'relative' as const,
  },
  customizeButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#8B5CF6',
  },
  infoIconContainer: {
    marginLeft: 4,
  },
  randomizeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  randomizeButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  randomizeButtonDisabled: {
    opacity: 0.6,
  },
  tooltipCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 24,
    marginTop: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  tooltipText: {
    fontSize: 13,
    color: '#92400E',
    lineHeight: 20,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerInfoIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  scienceModalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 24,
    paddingBottom: 40,
    maxHeight: '85%',
    height: '85%',
  },
  scienceContent: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  scienceMainTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 16,
    lineHeight: 28,
  },
  scienceText: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 24,
    marginBottom: 20,
  },
  scienceBulletPoint: {
    flexDirection: 'row',
    marginBottom: 16,
    paddingLeft: 8,
  },
  bulletDot: {
    fontSize: 20,
    color: '#8B5CF6',
    marginRight: 12,
    marginTop: -2,
  },
  bulletContent: {
    flex: 1,
  },
  bulletTitle: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 4,
  },
  bulletText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 22,
  },
  scienceDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 20,
  },
  scienceBottomCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  scienceBottomIcon: {
    fontSize: 20,
    marginTop: 2,
  },
  scienceBottomText: {
    flex: 1,
    fontSize: 14,
    color: '#065F46',
    lineHeight: 22,
    fontWeight: '500' as const,
  },
  scienceCloseButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 24,
    marginTop: 8,
  },
  scienceCloseButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  warningModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    alignItems: 'center' as const,
  },
  warningIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FEF3C7',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginBottom: 16,
  },
  warningTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center' as const,
  },
  warningMessage: {
    fontSize: 15,
    color: '#6B7280',
    lineHeight: 24,
    textAlign: 'center' as const,
    marginBottom: 24,
  },
  warningActions: {
    flexDirection: 'row' as const,
    gap: 12,
    width: '100%',
  },
  warningCancelButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center' as const,
  },
  warningCancelButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  warningConfirmButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#8B5CF6',
    alignItems: 'center' as const,
  },
  warningConfirmButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  disclaimerBanner: {
    backgroundColor: '#FEF3C7',
    borderBottomWidth: 1,
    borderBottomColor: '#FDE68A',
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  disclaimerText: {
    fontSize: 12,
    color: '#92400E',
    lineHeight: 18,
  },
  disclaimerBold: {
    fontWeight: '700' as const,
  },
});
