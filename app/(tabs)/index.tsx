import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Flame, Apple, Dumbbell, TrendingUp, Activity, Zap, X, Target, RefreshCw, Clock, ChevronLeft, ChevronRight, Award, Calendar as CalendarIcon, Plus } from 'lucide-react-native';
import InfoTooltip from '@/components/InfoTooltip';
import DailyMotivation from '@/components/DailyMotivation';
import { useUser } from '@/contexts/UserContext';
import { useHealthSync } from '@/contexts/HealthSyncContext';
import { useDailyTracker } from '@/contexts/DailyTrackerContext';
import { useAuth } from '@/contexts/AuthContext';
import ProgressRing from '@/components/ProgressRing';
import { useState, useEffect, useMemo } from 'react';
import { calculateStreaks, getStreakMessage, getWeeklyGoalProgress } from '@/utils/streakTracker';
import { getRestDayRecommendation } from '@/utils/restDayRecommendations';
import { useRouter } from 'expo-router';
import { useDisclaimer } from '@/contexts/DisclaimerContext';
import DisclaimerModal from '@/components/DisclaimerModal';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function DashboardScreen() {
  const colors = useThemeColors();
  const { profile, macros } = useUser();
  const { user } = useAuth();
  const { setSelectedDate, currentEntry, updateCaloriesBurned, clearManualOverride, getEntry, entries, loadEntries } = useDailyTracker();
  const { healthData, isSyncing, isHealthSyncEnabled, syncHealthData, enableHealthSync } = useHealthSync();
  const { hasAcceptedDisclaimer, isLoading: disclaimerLoading, acceptDisclaimer } = useDisclaimer();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [caloriesModalVisible, setCaloriesModalVisible] = useState(false);
  const [caloriesBurnedInput, setCaloriesBurnedInput] = useState('');
  const [macroInfoModalVisible, setMacroInfoModalVisible] = useState(false);
  const [selectedMacro, setSelectedMacro] = useState<'carbs' | 'protein' | 'fats' | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showDisclaimerModal, setShowDisclaimerModal] = useState(false);



  useEffect(() => {
    if (profile?.healthSyncEnabled && !isHealthSyncEnabled) {
      enableHealthSync(true);
    }
  }, [profile?.healthSyncEnabled]);

  useEffect(() => {
    if (isHealthSyncEnabled && healthData.activeCalories > 0) {
      const today = new Date().toISOString().split('T')[0];
      updateCaloriesBurned(today, healthData.activeCalories);
    }
  }, [healthData.activeCalories, isHealthSyncEnabled, updateCaloriesBurned]);

  useEffect(() => {
    const todayDate = new Date().toISOString().split('T')[0];
    setSelectedDate(todayDate);
  }, [setSelectedDate]);

  const streakInfo = useMemo(() => calculateStreaks(entries), [entries]);
  const weeklyGoalProgress = useMemo(() => {
    if (!profile) return 0;
    return getWeeklyGoalProgress(streakInfo.workoutsThisWeek, profile.daysPerWeek);
  }, [streakInfo.workoutsThisWeek, profile]);
  
  const restDayRecommendation = useMemo(() => {
    if (!profile) return null;
    return getRestDayRecommendation(entries, profile.daysPerWeek);
  }, [entries, profile]);

  const todayLog = currentEntry;
  const [viewingDaysAgo, setViewingDaysAgo] = useState(0);
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  const viewedEntry = useMemo(() => {
    if (viewingDaysAgo === 0) {
      return currentEntry;
    }
    const viewDate = new Date();
    viewDate.setDate(viewDate.getDate() - viewingDaysAgo);
    const viewDateStr = viewDate.toISOString().split('T')[0];
    return getEntry(viewDateStr);
  }, [viewingDaysAgo, getEntry, currentEntry]);
  
  const viewedDateLabel = useMemo(() => {
    if (viewingDaysAgo === 0) return 'Today';
    if (viewingDaysAgo === 1) return 'Yesterday';
    if (viewingDaysAgo === 2) return '2 Days Ago';
    if (viewingDaysAgo <= 7) return `${viewingDaysAgo} Days Ago`;
    const viewDate = new Date();
    viewDate.setDate(viewDate.getDate() - viewingDaysAgo);
    return viewDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }, [viewingDaysAgo]);

  if (!profile || !macros) {
    return null;
  }

  const calorieProgress = macros.calories > 0 ? (todayLog.totalCalories || 0) / macros.calories : 0;
  const proteinProgress = macros.protein > 0 ? (todayLog.totalProtein || 0) / macros.protein : 0;
  const carbsProgress = macros.carbs > 0 ? (todayLog.totalCarbs || 0) / macros.carbs : 0;
  const fatsProgress = macros.fats > 0 ? (todayLog.totalFats || 0) / macros.fats : 0;

  const netCalories = (todayLog.totalCalories || 0) - (todayLog.caloriesBurned || 0);

  const primaryGoal = profile.goals && profile.goals.length > 0 ? profile.goals[0] : 'maintain';
  const goalText = primaryGoal === 'lose' ? 'Fat Loss' : primaryGoal === 'gain' ? 'Muscle Gain' : primaryGoal === 'strength' ? 'Strength' : primaryGoal === 'endurance' ? 'Endurance' : primaryGoal === 'recomposition' ? 'Recomposition' : primaryGoal === 'powerbuilding' ? 'Powerbuilding' : primaryGoal === 'bodybuilding' ? 'Bodybuilding' : 'Maintenance';
  const goalEmoji = primaryGoal === 'lose' ? '🔥' : primaryGoal === 'gain' ? '💪' : primaryGoal === 'strength' ? '🏋️' : primaryGoal === 'endurance' ? '🏃' : primaryGoal === 'recomposition' ? '🔄' : primaryGoal === 'powerbuilding' ? '⚙️' : primaryGoal === 'bodybuilding' ? '🏆' : '⚖️';

  const handleUpdateCaloriesBurned = async () => {
    const todayDate = new Date().toISOString().split('T')[0];
    const inputValue = caloriesBurnedInput.trim();
    const value = inputValue === '' || inputValue === '0' ? 0 : parseFloat(inputValue);
    
    if (isNaN(value)) {
      console.error('❌ Invalid calorie value:', caloriesBurnedInput);
      return;
    }
    
    if (value < 0) {
      console.error('❌ Calorie value cannot be negative:', caloriesBurnedInput);
      return;
    }
    
    console.log('✅ Updating calories burned to:', value, '(value zero explicitly allowed)');
    await updateCaloriesBurned(todayDate, value, true);
    setCaloriesBurnedInput('');
    setCaloriesModalVisible(false);
  };

  const handleClearOverride = async () => {
    const todayDate = new Date().toISOString().split('T')[0];
    await clearManualOverride(todayDate);
    if (isHealthSyncEnabled && healthData.activeCalories > 0) {
      await updateCaloriesBurned(todayDate, healthData.activeCalories, false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEntries();
    if (isHealthSyncEnabled) {
      await syncHealthData();
    }
    setRefreshing(false);
  };

  const styles = createStyles(colors);

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#8B5CF6"
          colors={['#8B5CF6']}
        />
      }
    >
      <LinearGradient
        colors={['#8B5CF6', '#3B82F6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 20 }]}
      >
        <Text style={styles.greeting}>Hello{profile.nickname ? `, ${profile.nickname}` : profile.username ? `, ${profile.username}` : ''}!</Text>
        <Text style={styles.goalBadge}>{goalEmoji} {goalText} Journey</Text>
      </LinearGradient>

      <View style={styles.content}>
        <DailyMotivation />

        {streakInfo.currentStreak > 0 && (
          <View style={styles.streakCard}>
            <LinearGradient
              colors={['#F59E0B', '#D97706']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.streakGradient}
            >
              <View style={styles.streakIconContainer}>
                <Award size={32} color="#FFFFFF" />
              </View>
              <View style={styles.streakContent}>
                <Text style={styles.streakNumber}>{streakInfo.currentStreak} Day Streak</Text>
                <Text style={styles.streakMessage}>{getStreakMessage(streakInfo.currentStreak)}</Text>
                <View style={styles.streakStats}>
                  <View style={styles.streakStat}>
                    <Text style={styles.streakStatValue}>{streakInfo.totalWorkouts}</Text>
                    <Text style={styles.streakStatLabel}>Total Workouts</Text>
                  </View>
                  <View style={styles.streakStat}>
                    <Text style={styles.streakStatValue}>{streakInfo.longestStreak}</Text>
                    <Text style={styles.streakStatLabel}>Longest Streak</Text>
                  </View>
                </View>
              </View>
            </LinearGradient>
          </View>
        )}

        {profile && (
          <View style={styles.weeklyGoalCard}>
            <View style={styles.weeklyGoalHeader}>
              <View style={styles.weeklyGoalLeft}>
                <CalendarIcon size={20} color="#8B5CF6" />
                <Text style={styles.weeklyGoalTitle}>Weekly Goal</Text>
              </View>
              <Text style={styles.weeklyGoalProgress}>{streakInfo.workoutsThisWeek} / {profile.daysPerWeek}</Text>
            </View>
            <View style={styles.weeklyProgressBar}>
              <View style={[styles.weeklyProgressFill, { width: `${weeklyGoalProgress}%` }]} />
            </View>
            <Text style={styles.weeklyGoalSubtext}>
              {streakInfo.workoutsThisWeek >= profile.daysPerWeek 
                ? '✨ Goal achieved! Keep crushing it!' 
                : `${profile.daysPerWeek - streakInfo.workoutsThisWeek} workout${profile.daysPerWeek - streakInfo.workoutsThisWeek === 1 ? '' : 's'} left this week`}
            </Text>
          </View>
        )}

        <View style={styles.quickActionsCard}>
          <Text style={styles.quickActionsTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => router.push('/(tabs)/nutrition')}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#DCFCE7' }]}>
                <Plus size={20} color="#10B981" />
              </View>
              <Text style={styles.quickActionLabel}>Log Meal</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => router.push('/(tabs)/workouts')}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#EDE9FE' }]}>
                <Dumbbell size={20} color="#8B5CF6" />
              </View>
              <Text style={styles.quickActionLabel}>Workout</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => router.push('/(tabs)/profile')}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#DBEAFE' }]}>
                <Target size={20} color="#3B82F6" />
              </View>
              <Text style={styles.quickActionLabel}>Update Stats</Text>
            </TouchableOpacity>
          </View>
        </View>

        {restDayRecommendation && restDayRecommendation.shouldRest && restDayRecommendation.severity !== 'low' && (
          <View style={[
            styles.restDayCard,
            restDayRecommendation.severity === 'high' && styles.restDayCardHigh,
            restDayRecommendation.severity === 'medium' && styles.restDayCardMedium,
          ]}>
            <View style={styles.restDayHeader}>
              <Text style={styles.restDayIcon}>🛌</Text>
              <Text style={styles.restDayTitle}>Rest Day Recommended</Text>
            </View>
            <Text style={styles.restDayReason}>{restDayRecommendation.reason}</Text>
            <Text style={styles.restDayTip}>{restDayRecommendation.tip}</Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today&apos;s Overview</Text>
          
          <View style={styles.yesterdayCard}>
            <View style={styles.yesterdayHeader}>
              <TouchableOpacity 
                onPress={() => setViewingDaysAgo(prev => prev + 1)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.navButton}
              >
                <ChevronLeft size={20} color="#8B5CF6" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.yesterdayTitleContainer}>
                <Clock size={18} color="#8B5CF6" />
                <Text style={styles.yesterdayTitle}>{viewedDateLabel}</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => setViewingDaysAgo(prev => Math.max(0, prev - 1))}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.navButton}
                disabled={viewingDaysAgo === 0}
              >
                <ChevronRight size={20} color={viewingDaysAgo === 0 ? '#D1D5DB' : '#8B5CF6'} />
              </TouchableOpacity>
            </View>
            <Text style={styles.yesterdayDate}>{viewedEntry.date}</Text>
            <View style={styles.yesterdayContent}>
              <View style={styles.yesterdayStat}>
                <Text style={styles.yesterdayStatLabel}>Intake</Text>
                <Text style={styles.yesterdayStatValue}>
                  {viewedEntry.totalCalories > 0 ? `${viewedEntry.totalCalories} kcal` : 'No data'}
                </Text>
              </View>
              <View style={styles.yesterdayStat}>
                <Text style={styles.yesterdayStatLabel}>Burned</Text>
                <Text style={styles.yesterdayStatValue}>
                  {viewedEntry.caloriesBurned > 0 ? `${viewedEntry.caloriesBurned} kcal` : 'No data'}
                </Text>
              </View>
              <View style={styles.yesterdayStat}>
                <Text style={styles.yesterdayStatLabel}>Workouts</Text>
                <Text style={styles.yesterdayStatValue}>
                  {viewedEntry.workouts.length > 0 ? `${viewedEntry.workouts.length} done` : 'No data'}
                </Text>
              </View>
            </View>
          </View>
          
          <View style={styles.caloriesCard}>
            <View style={styles.caloriesRow}>
              <View style={styles.caloriesItem}>
                <View style={[styles.caloriesIcon, { backgroundColor: '#FEF3C7' }]}>
                  <Flame size={20} color="#F59E0B" />
                </View>
                <View style={styles.caloriesTextContainer}>
                  <View style={styles.labelWithInfo}>
                    <Text style={styles.caloriesLabel} numberOfLines={1} ellipsizeMode="tail">Eaten</Text>
                    <InfoTooltip 
                      title="Calories Eaten"
                      description="This shows the total calories you've eaten today based on your logged meals. Add food items for breakfast, lunch, dinner, or snacks to track your intake."
                      iconSize={12}
                    />
                  </View>
                  <Text style={styles.caloriesValue} numberOfLines={1} ellipsizeMode="tail">{todayLog.totalCalories} kcal</Text>
                </View>
              </View>

              <View style={styles.caloriesItem}>
                <View style={[styles.caloriesIcon, { backgroundColor: '#DBEAFE' }]}>
                  <Activity size={20} color="#3B82F6" />
                </View>
                <View style={styles.caloriesTextContainer}>
                  <View style={styles.labelWithInfo}>
                    <Text style={styles.caloriesLabel} numberOfLines={1} ellipsizeMode="tail">Burned</Text>
                    <InfoTooltip 
                      title="Calories Burned"
                      description="This is your total energy burned today — it includes your body's base metabolism, your daily movement, and any workouts you've logged or synced. This number updates automatically as your day progresses."
                      iconSize={12}
                    />
                  </View>
                  <View style={styles.caloriesValueRow}>
                    <Text style={styles.caloriesValue} numberOfLines={1} ellipsizeMode="tail">{todayLog.caloriesBurned} kcal</Text>
                    {isHealthSyncEnabled && healthData.activeCalories > 0 && !todayLog.caloriesBurnedManualOverride && (
                      <Text style={styles.syncedLabel}>📱</Text>
                    )}
                    {todayLog.caloriesBurnedManualOverride && (
                      <Text style={styles.manualLabel}>✏️</Text>
                    )}
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.netCaloriesContainer}>
              <View style={[styles.caloriesIcon, { backgroundColor: '#F0FDF4' }]}>
                <Zap size={22} color="#10B981" />
              </View>
              <View style={styles.netCaloriesContent}>
                <View style={styles.labelWithInfo}>
                  <Text style={styles.netCaloriesLabel} numberOfLines={1} ellipsizeMode="tail">Net Calories</Text>
                  <InfoTooltip 
                    title="Net Calories"
                    description="This is the balance between your calories eaten and calories burned.\n\n• Positive (+) means a surplus (good for bulking).\n• Negative (–) means a deficit (good for fat loss).\n• Around zero means maintenance or recomposition."
                    iconSize={14}
                  />
                </View>
                <Text style={[
                  styles.netCaloriesValue,
                  netCalories < 0 && { color: '#EF4444' },
                  netCalories > macros.calories && { color: '#F59E0B' },
                ]}>
                  {netCalories > 0 ? '+' : ''}{netCalories} kcal
                </Text>
                <Text style={[
                  styles.netCaloriesHint,
                  netCalories < 0 && { color: '#EF4444' },
                  netCalories > macros.calories && { color: '#F59E0B' },
                ]}>
                  {primaryGoal === 'lose' && netCalories < 0 && '✓ Deficit - On track for fat loss'}
                  {primaryGoal === 'gain' && netCalories > 0 && '✓ Surplus - On track for muscle gain'}
                  {primaryGoal === 'maintain' && Math.abs(netCalories) < 200 && '✓ Balanced - Maintaining well'}
                  {!((primaryGoal === 'lose' && netCalories < 0) || (primaryGoal === 'gain' && netCalories > 0) || (primaryGoal === 'maintain' && Math.abs(netCalories) < 200)) && 
                    (netCalories > 0 ? 'Calorie surplus' : netCalories < 0 ? 'Calorie deficit' : 'Balanced intake')}
                </Text>
              </View>
            </View>

            {todayLog.caloriesBurnedManualOverride && (
              <View style={styles.manualOverrideNotice}>
                <Text style={styles.manualOverrideText}>🔒 Manual override active — Health sync paused for today</Text>
              </View>
            )}

            <View style={styles.actionsRow}>
              {isHealthSyncEnabled && !todayLog.caloriesBurnedManualOverride && (
                <TouchableOpacity 
                  style={[styles.updateButton, styles.syncButton]}
                  onPress={syncHealthData}
                  disabled={isSyncing}
                >
                  <RefreshCw size={16} color="#3B82F6" />
                  <Text style={[styles.updateButtonText, styles.syncButtonText]}>
                    {isSyncing ? 'Syncing...' : 'Sync Now'}
                  </Text>
                </TouchableOpacity>
              )}
              {todayLog.caloriesBurnedManualOverride && isHealthSyncEnabled && (
                <TouchableOpacity 
                  style={[styles.updateButton, styles.resumeSyncButton]}
                  onPress={handleClearOverride}
                >
                  <RefreshCw size={16} color="#10B981" />
                  <Text style={[styles.updateButtonText, styles.resumeSyncButtonText]}>
                    Resume Sync
                  </Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity 
                style={[styles.updateButton, isHealthSyncEnabled && styles.updateButtonSecondary]}
                onPress={() => {
                  setCaloriesBurnedInput(todayLog.caloriesBurned.toString());
                  setCaloriesModalVisible(true);
                }}
              >
                <Text style={styles.updateButtonText}>Manual Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Macros Progress</Text>
          
          <View style={styles.mainRing}>
            <ProgressRing
              size={200}
              strokeWidth={16}
              progress={calorieProgress}
              color="#F97316"
              label="Calories"
              value={todayLog.totalCalories.toString()}
              unit={` / ${macros.calories}`}
            />
          </View>

          <View style={styles.statsGrid}>
            <TouchableOpacity 
              style={styles.statCard}
              onPress={() => {
                setSelectedMacro('protein');
                setMacroInfoModalVisible(true);
              }}
              activeOpacity={0.7}
            >
              <ProgressRing
                size={100}
                strokeWidth={8}
                progress={proteinProgress}
                color="#10B981"
                label="Protein"
                value={todayLog.totalProtein.toString()}
                unit="g"
              />
              <View style={{ position: 'absolute' as const, top: 8, right: 8 }}>
                <InfoTooltip 
                  title="Protein"
                  description="Builds and repairs muscle tissue. Essential for recovery and strength. 1g = 4 kcal."
                  iconSize={14}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.statCard}
              onPress={() => {
                setSelectedMacro('carbs');
                setMacroInfoModalVisible(true);
              }}
              activeOpacity={0.7}
            >
              <ProgressRing
                size={100}
                strokeWidth={8}
                progress={carbsProgress}
                color="#3B82F6"
                label="Carbs"
                value={todayLog.totalCarbs.toString()}
                unit="g"
              />
              <View style={{ position: 'absolute' as const, top: 8, right: 8 }}>
                <InfoTooltip 
                  title="Carbs"
                  description="Primary fuel source. Powers your workouts and brain. Each gram = 4 kcal."
                  iconSize={14}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.statCard}
              onPress={() => {
                setSelectedMacro('fats');
                setMacroInfoModalVisible(true);
              }}
              activeOpacity={0.7}
            >
              <ProgressRing
                size={100}
                strokeWidth={8}
                progress={fatsProgress}
                color="#F59E0B"
                label="Fats"
                value={todayLog.totalFats.toString()}
                unit="g"
              />
              <View style={{ position: 'absolute' as const, top: 8, right: 8 }}>
                <InfoTooltip 
                  title="Fats"
                  description="Supports hormones, joints, and brain function. 1g = 9 kcal."
                  iconSize={14}
                />
              </View>
            </TouchableOpacity>
          </View>
        </View>





        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Stats</Text>
          
          <View style={styles.quickStatsGrid}>
            <View style={styles.quickStatCard}>
              <Text style={styles.quickStatValue}>
                {Object.values(todayLog.meals).reduce((total, category) => total + category.length, 0)}
              </Text>
              <Text style={styles.quickStatLabel}>Meals Today</Text>
            </View>

            <View style={styles.quickStatCard}>
              <Text style={styles.quickStatValue}>{Math.round(calorieProgress * 100)}%</Text>
              <Text style={styles.quickStatLabel}>Goal Progress</Text>
            </View>

            <View style={styles.quickStatCard}>
              <Text style={styles.quickStatValue}>{Math.max(0, macros.calories - todayLog.totalCalories)}</Text>
              <Text style={styles.quickStatLabel}>Remaining</Text>
            </View>
          </View>
        </View>
      </View>

      <Modal
        visible={caloriesModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setCaloriesModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Calories Burned</Text>
              <TouchableOpacity onPress={() => setCaloriesModalVisible(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalHint}>
              Current: {todayLog.caloriesBurned} kcal
              {isHealthSyncEnabled && healthData.activeCalories > 0 && `\nActive Calories (Synced): ${healthData.activeCalories} kcal`}
              {isHealthSyncEnabled && '\n\nNote: Manual update will override Health sync until you resume sync or the next day.'}
              {!isHealthSyncEnabled && '\n\nTip: You can enter 0 to reset calories burned for today.'}
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Calories Burned</Text>
              <TextInput
                style={styles.input}
                value={caloriesBurnedInput}
                onChangeText={setCaloriesBurnedInput}
                placeholder="Enter calories (or 0 to reset)"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleUpdateCaloriesBurned}
            >
              <Text style={styles.submitButtonText}>Update</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDatePicker}
        animationType="fade"
        transparent
        onRequestClose={() => setShowDatePicker(false)}
      >
        <TouchableOpacity 
          style={styles.datePickerOverlay}
          activeOpacity={1}
          onPress={() => setShowDatePicker(false)}
        >
          <View style={styles.datePickerContent}>
            <View style={styles.datePickerHeader}>
              <Text style={styles.datePickerTitle}>Jump to Date</Text>
              <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.datePickerList}>
              <TouchableOpacity
                style={styles.datePickerOption}
                onPress={() => {
                  setViewingDaysAgo(0);
                  setShowDatePicker(false);
                }}
              >
                <Text style={styles.datePickerOptionText}>Today</Text>
              </TouchableOpacity>
              {(() => {
                const accountCreationDate = user?.createdAt ? new Date(user.createdAt) : null;
                const today = new Date();
                const accountAgeInDays = accountCreationDate 
                  ? Math.floor((today.getTime() - accountCreationDate.getTime()) / (1000 * 60 * 60 * 24))
                  : Infinity;
                
                const daysAgoOptions: number[] = [];
                if (accountAgeInDays >= 1) daysAgoOptions.push(1);
                if (accountAgeInDays >= 2) daysAgoOptions.push(2);
                if (accountAgeInDays >= 3) daysAgoOptions.push(3);
                if (accountAgeInDays >= 7) daysAgoOptions.push(7);
                if (accountAgeInDays >= 14) daysAgoOptions.push(14);
                if (accountAgeInDays >= 30) daysAgoOptions.push(30);
                if (accountAgeInDays > 365) daysAgoOptions.push(365);
                if (accountAgeInDays > 730) daysAgoOptions.push(730);
                
                return daysAgoOptions.map((daysAgo) => {
                  const date = new Date();
                  date.setDate(date.getDate() - daysAgo);
                  const label = daysAgo === 1 ? 'Yesterday' : 
                               daysAgo === 2 ? '2 days ago' :
                               daysAgo === 3 ? '3 days ago' :
                               daysAgo === 7 ? '1 week ago' :
                               daysAgo === 14 ? '2 weeks ago' : 
                               daysAgo === 30 ? '1 month ago' :
                               daysAgo === 365 ? '1 year ago' : '2+ years ago';
                  return (
                    <TouchableOpacity
                      key={daysAgo}
                      style={styles.datePickerOption}
                      onPress={() => {
                        setViewingDaysAgo(daysAgo);
                        setShowDatePicker(false);
                      }}
                    >
                      <Text style={styles.datePickerOptionText}>{label}</Text>
                      <Text style={styles.datePickerOptionDate}>{date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
                    </TouchableOpacity>
                  );
                });
              })()}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal
        visible={macroInfoModalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setMacroInfoModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMacroInfoModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedMacro === 'protein' && 'Protein'}
                {selectedMacro === 'carbs' && 'Carbohydrates'}
                {selectedMacro === 'fats' && 'Fats'}
              </Text>
              <TouchableOpacity onPress={() => setMacroInfoModalVisible(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <Text style={styles.macroInfoText}>
              {selectedMacro === 'protein' && (
                'Builds and repairs muscle tissue. Essential for recovery and strength. Each gram provides 4 calories.\n\n🎯 Target: ' + macros.protein + 'g per day'
              )}
              {selectedMacro === 'carbs' && (
                'Primary fuel source. Powers your workouts and brain. Each gram provides 4 calories.\n\n🎯 Target: ' + macros.carbs + 'g per day'
              )}
              {selectedMacro === 'fats' && (
                'Supports hormones, joints, and brain function. Each gram provides 9 calories.\n\n🎯 Target: ' + macros.fats + 'g per day'
              )}
            </Text>
          </View>
        </TouchableOpacity>
      </Modal>

    </ScrollView>
  );
}

const createStyles = (colors: ReturnType<typeof useThemeColors>) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundSecondary,
  },
  header: {
    paddingBottom: 30,
    paddingHorizontal: 24,
  },
  greeting: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  goalBadge: {
    fontSize: 16,
    color: '#E0E7FF',
  },
  content: {
    padding: 24,
    gap: 24,
  },
  section: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: colors.textPrimary,
  },
  caloriesCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 16,
  },
  caloriesRow: {
    flexDirection: 'row',
    gap: 12,
  },
  caloriesItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
  },
  caloriesIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  caloriesTextContainer: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  caloriesValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'nowrap' as const,
  },
  caloriesLabel: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '600' as const,
    lineHeight: 13,
    flexShrink: 1,
  },
  caloriesValue: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
    lineHeight: 20,
    flexShrink: 1,
  },
  netCaloriesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  netCaloriesContent: {
    flex: 1,
  },
  netCaloriesLabel: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 22,
    flexShrink: 1,
  },
  netCaloriesValue: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#10B981',
    marginBottom: 4,
  },
  netCaloriesHint: {
    fontSize: 12,
    color: '#10B981',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  updateButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  syncButton: {
    backgroundColor: '#EFF6FF',
  },
  updateButtonSecondary: {
    backgroundColor: '#F9FAFB',
  },
  updateButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  syncButtonText: {
    color: '#3B82F6',
  },
  syncedLabel: {
    fontSize: 10,
    color: '#3B82F6',
  },
  manualLabel: {
    fontSize: 10,
    color: '#F59E0B',
  },
  manualOverrideNotice: {
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  manualOverrideText: {
    fontSize: 12,
    color: '#92400E',
    textAlign: 'center' as const,
    fontWeight: '600' as const,
  },
  resumeSyncButton: {
    backgroundColor: '#D1FAE5',
  },
  resumeSyncButtonText: {
    color: '#10B981',
  },
  mainRing: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    position: 'relative' as const,
  },
  goalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  goalIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalInfo: {
    flex: 1,
  },
  goalLabel: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 22,
  },
  goalValue: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#111827',
  },
  quickStatsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  quickStatCard: {
    flex: 1,
    backgroundColor: colors.cardBg,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  quickStatValue: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#8B5CF6',
    marginBottom: 4,
  },
  quickStatLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  yesterdayCard: {
    backgroundColor: colors.backgroundTertiary,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  yesterdayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  yesterdayTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  navButton: {
    padding: 4,
  },
  yesterdayTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#374151',
  },
  yesterdayContent: {
    flexDirection: 'row',
    gap: 12,
  },
  yesterdayStat: {
    flex: 1,
    backgroundColor: colors.cardBg,
    borderRadius: 12,
    padding: 12,
    minHeight: 60,
    justifyContent: 'center',
  },
  yesterdayStatLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  yesterdayStatValue: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
  },
  yesterdayDate: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 12,
    textAlign: 'center' as const,
  },
  labelWithInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginBottom: 2,
    flexWrap: 'nowrap' as const,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: colors.cardBg,
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: colors.textPrimary,
  },
  modalHint: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 20,
    lineHeight: 20,
  },
  inputGroup: {
    marginBottom: 20,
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
    borderWidth: 1,
    borderColor: '#E5E7EB',
    color: '#111827',
  },
  submitButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  datePickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  datePickerContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
    maxHeight: '70%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  datePickerTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
  },
  datePickerList: {
    padding: 12,
  },
  datePickerOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  datePickerOptionText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
  },
  datePickerOptionDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  macroInfoText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
  },

  streakCard: {
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  streakGradient: {
    flexDirection: 'row',
    padding: 20,
    gap: 16,
    alignItems: 'center',
  },
  streakIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  streakContent: {
    flex: 1,
  },
  streakNumber: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  streakMessage: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 12,
  },
  streakStats: {
    flexDirection: 'row',
    gap: 20,
  },
  streakStat: {
    alignItems: 'center' as const,
  },
  streakStatValue: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  streakStatLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  weeklyGoalCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  weeklyGoalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  weeklyGoalLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  weeklyGoalTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.textPrimary,
  },
  weeklyGoalProgress: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#8B5CF6',
  },
  weeklyProgressBar: {
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  weeklyProgressFill: {
    height: '100%',
    backgroundColor: '#8B5CF6',
    borderRadius: 4,
  },
  weeklyGoalSubtext: {
    fontSize: 13,
    color: '#6B7280',
  },
  quickActionsCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  quickActionsTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.textPrimary,
    marginBottom: 16,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionButton: {
    flex: 1,
    alignItems: 'center' as const,
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: colors.backgroundTertiary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginBottom: 8,
  },
  quickActionLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#374151',
    textAlign: 'center' as const,
  },
  restDayCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#FDE68A',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  restDayCardMedium: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FCD34D',
  },
  restDayCardHigh: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FCA5A5',
  },
  restDayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  restDayIcon: {
    fontSize: 32,
  },
  restDayTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#92400E',
  },
  restDayReason: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#78350F',
    marginBottom: 8,
  },
  restDayTip: {
    fontSize: 14,
    color: '#92400E',
    lineHeight: 20,
  },
});
