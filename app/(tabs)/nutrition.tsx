import { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, KeyboardAvoidingView, Platform, RefreshControl, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, X, ChevronLeft, ChevronRight, Calendar, CalendarDays, Sparkles, Edit3, Trash2 } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useUser } from '@/contexts/UserContext';
import { useDailyTracker } from '@/contexts/DailyTrackerContext';
import { useAuth } from '@/contexts/AuthContext';
import { useNutrition } from '@/contexts/NutritionContext';
import { Meal } from '@/types/user';

const MEAL_CATEGORIES = ['breakfast', 'lunch', 'dinner', 'snacks'] as const;
type MealCategory = typeof MEAL_CATEGORIES[number];

export default function NutritionScreen() {
  const { macros } = useUser();
  const { user } = useAuth();
  const { selectedDate, setSelectedDate, currentEntry, addMeal, deleteMeal, loadEntries } = useDailyTracker();
  const insets = useSafeAreaInsets();
  
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<MealCategory>('breakfast');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showCustomFoodForm, setShowCustomFoodForm] = useState(false);
  const [customFoodName, setCustomFoodName] = useState('');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFats, setCustomFats] = useState('');
  const { searchQuery, updateSearchQuery, searchResults, selectedItem, selectItem, clearSelection, addCustomFood, deleteCustomFood, isDeletingFood } = useNutrition();

  const handleAddMeal = async () => {
    if (!selectedItem) {
      Alert.alert('Missing Information', 'Please select a food or meal from the list.');
      return;
    }

    let mealName = '';
    let calories = 0;
    let protein = 0;
    let carbs = 0;
    let fats = 0;

    if (selectedItem.type === 'meal') {
      mealName = (selectedItem as any).mealName;
      calories = selectedItem.calories;
      protein = selectedItem.protein;
      carbs = selectedItem.carbs;
      fats = selectedItem.fat;
    } else {
      mealName = (selectedItem as any).name;
      calories = selectedItem.calories;
      protein = selectedItem.protein;
      carbs = selectedItem.carbs;
      fats = selectedItem.fat;
    }

    const newMeal: Meal = {
      id: Date.now().toString(),
      name: mealName,
      calories,
      protein,
      carbs,
      fats,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };

    await addMeal(selectedDate, selectedCategory, newMeal);
    
    clearSelection();
    setModalVisible(false);
  };

  const handleCreateCustomFood = async () => {
    if (!customFoodName.trim()) {
      Alert.alert('Missing Information', 'Please enter a food name.');
      return;
    }

    const calories = parseFloat(customCalories) || 0;
    const protein = parseFloat(customProtein) || 0;
    const carbs = parseFloat(customCarbs) || 0;
    const fats = parseFloat(customFats) || 0;

    if (calories === 0 && protein === 0 && carbs === 0 && fats === 0) {
      Alert.alert('Missing Information', 'Please enter at least one macro value.');
      return;
    }

    const newFood = await addCustomFood({
      name: customFoodName.trim(),
      calories,
      protein,
      carbs,
      fat: fats,
    });

    selectItem({ ...newFood, type: 'food' });
    
    setCustomFoodName('');
    setCustomCalories('');
    setCustomProtein('');
    setCustomCarbs('');
    setCustomFats('');
    setShowCustomFoodForm(false);

    Alert.alert('Success', `${newFood.name} has been added to your custom foods!`);
  };

  const handleDeleteMeal = async (category: MealCategory, mealId: string) => {
    try {
      console.log('Attempting to delete meal:', mealId, 'from', category);
      const result = await deleteMeal(selectedDate, category, mealId);
      
      if (result?.success === false) {
        Alert.alert('Delete Failed', result.error || 'Could not delete meal. Please try again.');
      }
    } catch (error) {
      console.error('Meal deletion error:', error);
      Alert.alert('Error', 'An unexpected error occurred while deleting the meal.');
    }
  };

  const goToPreviousDay = () => {
    const currentDate = new Date(selectedDate);
    currentDate.setDate(currentDate.getDate() - 1);
    setSelectedDate(currentDate.toISOString().split('T')[0]);
  };

  const goToNextDay = () => {
    const currentDate = new Date(selectedDate);
    currentDate.setDate(currentDate.getDate() + 1);
    setSelectedDate(currentDate.toISOString().split('T')[0]);
  };

  const goToToday = () => {
    setSelectedDate(new Date().toISOString().split('T')[0]);
  };

  const goToSpecificDate = (date: Date) => {
    setSelectedDate(date.toISOString().split('T')[0]);
    setShowDatePicker(false);
  };

  const isToday = selectedDate === new Date().toISOString().split('T')[0];
  const isTomorrow = selectedDate > new Date().toISOString().split('T')[0];
  
  const dateLabel = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    if (selectedDate === today) return 'Today';
    if (selectedDate === yesterdayStr) return 'Yesterday';
    if (selectedDate === tomorrowStr) return 'Tomorrow';
    
    const date = new Date(selectedDate);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }, [selectedDate]);

  const remaining = macros ? {
    calories: (macros.calories || 0) - (currentEntry.totalCalories || 0),
    protein: (macros.protein || 0) - (currentEntry.totalProtein || 0),
    carbs: (macros.carbs || 0) - (currentEntry.totalCarbs || 0),
    fats: (macros.fats || 0) - (currentEntry.totalFats || 0),
  } : null;

  const progress = macros ? {
    calories: macros.calories > 0 ? (currentEntry.totalCalories / macros.calories) * 100 : 0,
    protein: macros.protein > 0 ? (currentEntry.totalProtein / macros.protein) * 100 : 0,
    carbs: macros.carbs > 0 ? (currentEntry.totalCarbs / macros.carbs) * 100 : 0,
    fats: macros.fats > 0 ? (currentEntry.totalFats / macros.fats) * 100 : 0,
  } : null;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadEntries();
    setRefreshing(false);
  }, [loadEntries]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#10B981', '#059669']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 20 }]}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Nutrition</Text>
            <Text style={styles.headerSubtitle}>Track your daily intake</Text>
          </View>
        </View>
        
        <View style={styles.dateNavigation}>
          <TouchableOpacity onPress={goToPreviousDay} style={styles.dateNavButton}>
            <ChevronLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.dateLabelContainer}>
            <Calendar size={16} color="#FFFFFF" />
            <Text style={styles.dateLabel}>{dateLabel}</Text>
            <CalendarDays size={14} color="#FFFFFF" style={{ opacity: 0.8 }} />
          </TouchableOpacity>
          <TouchableOpacity onPress={goToNextDay} style={styles.dateNavButton}>
            <ChevronRight size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        
        {!isToday && (
          <TouchableOpacity onPress={goToToday} style={styles.todayButton}>
            <Text style={styles.todayButtonText}>Go to Today</Text>
          </TouchableOpacity>
        )}
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#10B981"
            colors={['#10B981']}
          />
        }
      >
        {remaining && progress && (
          <>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Daily Progress</Text>
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBarHeader}>
                  <Text style={styles.progressBarLabel}>Calories</Text>
                  <Text style={styles.progressBarValue}>{currentEntry.totalCalories} / {macros?.calories}</Text>
                </View>
                <View style={styles.progressBarTrack}>
                  <View style={[styles.progressBarFill, { width: `${Math.min(progress.calories, 100)}%`, backgroundColor: '#F97316' }]} />
                </View>
              </View>
            </View>

            <View style={styles.macrosGrid}>
              <View style={styles.macroCard}>
                <LinearGradient
                  colors={['#10B981', '#059669']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.macroGradient}
                >
                  <Text style={styles.macroLabel}>Protein</Text>
                  <Text style={styles.macroValue}>{currentEntry.totalProtein}g</Text>
                  <Text style={styles.macroTarget}>of {macros?.protein}g</Text>
                  <View style={styles.macroProgressMini}>
                    <View style={[styles.macroProgressMiniFill, { width: `${Math.min(progress.protein * 100, 100)}%` }]} />
                  </View>
                </LinearGradient>
              </View>

              <View style={styles.macroCard}>
                <LinearGradient
                  colors={['#3B82F6', '#2563EB']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.macroGradient}
                >
                  <Text style={styles.macroLabel}>Carbs</Text>
                  <Text style={styles.macroValue}>{currentEntry.totalCarbs}g</Text>
                  <Text style={styles.macroTarget}>of {macros?.carbs}g</Text>
                  <View style={styles.macroProgressMini}>
                    <View style={[styles.macroProgressMiniFill, { width: `${Math.min(progress.carbs * 100, 100)}%` }]} />
                  </View>
                </LinearGradient>
              </View>

              <View style={styles.macroCard}>
                <LinearGradient
                  colors={['#F59E0B', '#D97706']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.macroGradient}
                >
                  <Text style={styles.macroLabel}>Fats</Text>
                  <Text style={styles.macroValue}>{currentEntry.totalFats}g</Text>
                  <Text style={styles.macroTarget}>of {macros?.fats}g</Text>
                  <View style={styles.macroProgressMini}>
                    <View style={[styles.macroProgressMiniFill, { width: `${Math.min(progress.fats * 100, 100)}%` }]} />
                  </View>
                </LinearGradient>
              </View>
            </View>
          </>
        )}

        <View style={styles.section}>
          {MEAL_CATEGORIES.map((category) => {
            const meals = currentEntry.meals[category];
            const categoryLabel = category.charAt(0).toUpperCase() + category.slice(1);
            
            return (
              <View key={category} style={styles.categorySection}>
                <View style={styles.categoryHeader}>
                  <Text style={styles.categoryTitle}>{categoryLabel}</Text>
                  <TouchableOpacity
                    style={styles.addCategoryButton}
                    onPress={() => {
                      setSelectedCategory(category);
                      setModalVisible(true);
                    }}
                    disabled={isTomorrow}
                  >
                    <Plus size={18} color={isTomorrow ? "#D1D5DB" : "#10B981"} />
                  </TouchableOpacity>
                </View>

                {!meals || meals.length === 0 ? (
                  <View style={styles.emptyCategory}>
                    <Text style={styles.emptyCategoryText}>No items added</Text>
                  </View>
                ) : (
                  meals.map((meal) => meal ? (
                    <View key={meal.id} style={styles.mealCard}>
                      <View style={styles.mealHeader}>
                        <View style={styles.mealInfo}>
                          <Text style={styles.mealName}>{meal.name}</Text>
                          <Text style={styles.mealTime}>{meal.time}</Text>
                        </View>
                        {!isTomorrow && (
                          <TouchableOpacity
                            onPress={() => handleDeleteMeal(category, meal.id)}
                            style={styles.deleteButton}
                          >
                            <X size={20} color="#EF4444" />
                          </TouchableOpacity>
                        )}
                      </View>
                      <View style={styles.mealMacros}>
                        <View style={styles.macroItem}>
                          <Text style={styles.mealMacroValue}>{meal.calories}</Text>
                          <Text style={styles.mealMacroLabel}>cal</Text>
                        </View>
                        <View style={styles.macroItem}>
                          <Text style={styles.mealMacroValue}>{meal.protein}g</Text>
                          <Text style={styles.mealMacroLabel}>protein</Text>
                        </View>
                        <View style={styles.macroItem}>
                          <Text style={styles.mealMacroValue}>{meal.carbs}g</Text>
                          <Text style={styles.mealMacroLabel}>carbs</Text>
                        </View>
                        <View style={styles.macroItem}>
                          <Text style={styles.mealMacroValue}>{meal.fats}g</Text>
                          <Text style={styles.mealMacroLabel}>fats</Text>
                        </View>
                      </View>
                    </View>
                  ) : null)
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView 
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add {selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              {showCustomFoodForm ? (
                <View>
                  <View style={styles.customFoodHeader}>
                    <Text style={styles.customFoodTitle}>Add Custom Food</Text>
                    <TouchableOpacity onPress={() => setShowCustomFoodForm(false)}>
                      <X size={20} color="#6B7280" />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Food Name</Text>
                    <TextInput
                      style={styles.input}
                      value={customFoodName}
                      onChangeText={setCustomFoodName}
                      placeholder="e.g., My Special Protein Shake"
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>

                  <View style={styles.macroInputsRow}>
                    <View style={styles.macroInputColumn}>
                      <Text style={styles.inputLabel}>Calories</Text>
                      <TextInput
                        style={styles.macroInput}
                        value={customCalories}
                        onChangeText={setCustomCalories}
                        placeholder="0"
                        placeholderTextColor="#9CA3AF"
                        keyboardType="numeric"
                      />
                    </View>
                    <View style={styles.macroInputColumn}>
                      <Text style={styles.inputLabel}>Protein (g)</Text>
                      <TextInput
                        style={styles.macroInput}
                        value={customProtein}
                        onChangeText={setCustomProtein}
                        placeholder="0"
                        placeholderTextColor="#9CA3AF"
                        keyboardType="numeric"
                      />
                    </View>
                  </View>

                  <View style={styles.macroInputsRow}>
                    <View style={styles.macroInputColumn}>
                      <Text style={styles.inputLabel}>Carbs (g)</Text>
                      <TextInput
                        style={styles.macroInput}
                        value={customCarbs}
                        onChangeText={setCustomCarbs}
                        placeholder="0"
                        placeholderTextColor="#9CA3AF"
                        keyboardType="numeric"
                      />
                    </View>
                    <View style={styles.macroInputColumn}>
                      <Text style={styles.inputLabel}>Fats (g)</Text>
                      <TextInput
                        style={styles.macroInput}
                        value={customFats}
                        onChangeText={setCustomFats}
                        placeholder="0"
                        placeholderTextColor="#9CA3AF"
                        keyboardType="numeric"
                      />
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.createCustomButton}
                    onPress={handleCreateCustomFood}
                  >
                    <Text style={styles.createCustomButtonText}>Create Custom Food</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Search Foods & Meals</Text>
                    <TextInput
                      style={styles.input}
                      value={searchQuery}
                      onChangeText={updateSearchQuery}
                      placeholder="e.g., Chicken, Banana, Rice..."
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>

                  {selectedItem ? (
                    <View style={styles.selectedMealCard}>
                      <View style={styles.selectedMealHeader}>
                        <Text style={styles.selectedMealTitle}>Selected {selectedItem.type === 'meal' ? 'Meal' : 'Food'}</Text>
                        <TouchableOpacity onPress={clearSelection}>
                          <X size={20} color="#6B7280" />
                        </TouchableOpacity>
                      </View>
                      <Text style={styles.selectedMealName}>
                        {selectedItem.type === 'meal' ? (selectedItem as any).mealName : (selectedItem as any).name}
                      </Text>
                      <View style={styles.selectedMealMacros}>
                        <View style={styles.selectedMealMacroItem}>
                          <Text style={styles.selectedMealMacroValue}>{selectedItem.calories}</Text>
                          <Text style={styles.selectedMealMacroLabel}>Calories</Text>
                        </View>
                        <View style={styles.selectedMealMacroItem}>
                          <Text style={styles.selectedMealMacroValue}>{selectedItem.protein}g</Text>
                          <Text style={styles.selectedMealMacroLabel}>Protein</Text>
                        </View>
                        <View style={styles.selectedMealMacroItem}>
                          <Text style={styles.selectedMealMacroValue}>{selectedItem.carbs}g</Text>
                          <Text style={styles.selectedMealMacroLabel}>Carbs</Text>
                        </View>
                        <View style={styles.selectedMealMacroItem}>
                          <Text style={styles.selectedMealMacroValue}>{selectedItem.fat}g</Text>
                          <Text style={styles.selectedMealMacroLabel}>Fats</Text>
                        </View>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.mealSearchResults}>
                      {searchResults.length === 0 && searchQuery.length > 0 && (
                        <View style={styles.noResultsContainer}>
                          <Text style={styles.noResultsText}>No results found</Text>
                          <Text style={styles.noResultsHint}>Try a different search or add a custom food</Text>
                        </View>
                      )}
                      {searchResults.length === 0 && searchQuery.length === 0 && (
                        <View style={styles.noResultsContainer}>
                          <Sparkles size={32} color="#10B981" />
                          <Text style={styles.searchHintText}>Start typing to search</Text>
                          <Text style={styles.searchHintSubtext}>Search from 500+ foods & 1000+ meals</Text>
                        </View>
                      )}
                      {searchResults.map((item, index) => {
                        const name = item.type === 'meal' ? (item as any).mealName : (item as any).name;
                        const isCustom = item.type === 'food' && (item as any).isCustom;
                        return (
                          <View key={index} style={styles.mealResultItem}>
                            <TouchableOpacity
                              style={styles.mealResultTouchable}
                              onPress={() => selectItem(item)}
                            >
                              <View style={styles.mealResultInfo}>
                                <View style={styles.mealResultNameRow}>
                                  <Text style={styles.mealResultName}>{name}</Text>
                                  {isCustom && (
                                    <View style={styles.customBadge}>
                                      <Text style={styles.customBadgeText}>Custom</Text>
                                    </View>
                                  )}
                                  <View style={[styles.typeBadge, item.type === 'meal' ? styles.mealBadge : styles.foodBadge]}>
                                    <Text style={styles.typeBadgeText}>{item.type === 'meal' ? 'Meal' : 'Food'}</Text>
                                  </View>
                                </View>
                                <Text style={styles.mealResultMacros}>
                                  {item.calories} cal • {item.protein}g P • {item.carbs}g C • {item.fat}g F
                                </Text>
                              </View>
                            </TouchableOpacity>
                            {isCustom && (
                              <TouchableOpacity
                                style={styles.deleteCustomFoodButton}
                                onPress={async () => {
                                  Alert.alert(
                                    'Delete Custom Food',
                                    `Are you sure you want to delete "${name}"?`,
                                    [
                                      { text: 'Cancel', style: 'cancel' },
                                      {
                                        text: 'Delete',
                                        style: 'destructive',
                                        onPress: async () => {
                                          const result = await deleteCustomFood(name);
                                          if (result?.success) {
                                            Alert.alert('Deleted', `${name} has been removed from your custom foods.`);
                                          } else {
                                            Alert.alert(
                                              'Delete Failed', 
                                              `Could not delete ${name}. ${result?.error || 'Please try again.'}`,
                                              [{ text: 'OK', style: 'default' }]
                                            );
                                          }
                                        },
                                      },
                                    ]
                                  );
                                }}
                                disabled={isDeletingFood}
                              >
                                <Trash2 size={18} color={isDeletingFood ? "#D1D5DB" : "#EF4444"} />
                              </TouchableOpacity>
                            )}
                          </View>
                        );
                      })}
                    </View>
                  )}

                  {!selectedItem && (
                    <TouchableOpacity
                      style={styles.addCustomFoodButton}
                      onPress={() => setShowCustomFoodForm(true)}
                    >
                      <Edit3 size={18} color="#10B981" />
                      <Text style={styles.addCustomFoodButtonText}>Can&apos;t find it? Add custom food</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}
            </ScrollView>

            {!showCustomFoodForm && (
              <TouchableOpacity
                style={[styles.submitButton, !selectedItem && styles.submitButtonDisabled]}
                onPress={handleAddMeal}
                disabled={!selectedItem}
              >
                <Text style={styles.submitButtonText}>Add to {selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}</Text>
              </TouchableOpacity>
            )}
          </View>
        </KeyboardAvoidingView>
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
                onPress={() => goToSpecificDate(new Date())}
              >
                <Text style={styles.datePickerOptionText}>Today</Text>
              </TouchableOpacity>
              {(() => {
                const accountCreationDate = user?.createdAt ? new Date(user.createdAt) : null;
                const today = new Date();
                const accountAgeInDays = accountCreationDate 
                  ? Math.floor((today.getTime() - accountCreationDate.getTime()) / (1000 * 60 * 60 * 24))
                  : Infinity;
                
                const daysAgoOptions = [-1, -2, -3, -7, -14, -30].filter(daysAgo => Math.abs(daysAgo) <= accountAgeInDays);
                
                if (accountAgeInDays > 365) {
                  daysAgoOptions.push(-365);
                }
                if (accountAgeInDays > 730) {
                  daysAgoOptions.push(-730);
                }
                
                return daysAgoOptions.map((daysAgo) => {
                  const date = new Date();
                  date.setDate(date.getDate() + daysAgo);
                  const label = daysAgo === -1 ? 'Yesterday' : 
                               daysAgo === -2 ? '2 days ago' :
                               daysAgo === -3 ? '3 days ago' :
                               daysAgo === -7 ? '1 week ago' :
                               daysAgo === -14 ? '2 weeks ago' : 
                               daysAgo === -30 ? '1 month ago' :
                               daysAgo === -365 ? '1 year ago' : '2+ years ago';
                  return (
                    <TouchableOpacity
                      key={daysAgo}
                      style={styles.datePickerOption}
                      onPress={() => goToSpecificDate(date)}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingBottom: 24,
    paddingHorizontal: 24,
  },
  headerContent: {
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#D1FAE5',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  summaryCard: {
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
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 16,
  },
  macrosGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  macroCard: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  macroGradient: {
    padding: 16,
    alignItems: 'center',
    minHeight: 140,
    justifyContent: 'center',
  },
  macroLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 8,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
  macroValue: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  macroTarget: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 12,
  },
  macroProgressMini: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  macroProgressMiniFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  section: {
    gap: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#6B7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
  mealCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  mealInfo: {
    flex: 1,
  },
  mealName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 4,
  },
  mealTime: {
    fontSize: 14,
    color: '#6B7280',
  },
  deleteButton: {
    padding: 4,
  },
  mealMacros: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  macroItem: {
    alignItems: 'center',
  },
  mealMacroValue: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 2,
  },
  mealMacroLabel: {
    fontSize: 12,
    color: '#6B7280',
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
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#111827',
  },
  modalForm: {
    paddingHorizontal: 24,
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
    marginHorizontal: 24,
    marginTop: 24,
    backgroundColor: '#10B981',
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
  inputDisabled: {
    backgroundColor: '#F3F4F6',
    opacity: 0.6,
  },
  inputHint: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  dateNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 12,
  },
  dateNavButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    minWidth: 150,
    justifyContent: 'center',
  },
  dateLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  todayButton: {
    alignSelf: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  todayButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  progressBarContainer: {
    gap: 8,
  },
  progressBarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressBarLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
  },
  progressBarValue: {
    fontSize: 13,
    color: '#6B7280',
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
  },
  addCategoryButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCategory: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed' as const,
  },
  emptyCategoryText: {
    fontSize: 14,
    color: '#9CA3AF',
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
  mealSearchResults: {
    maxHeight: 400,
    gap: 8,
  },
  mealResultItem: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
  },
  mealResultTouchable: {
    flex: 1,
    padding: 16,
  },
  deleteCustomFoodButton: {
    padding: 12,
    marginRight: 8,
  },
  mealResultInfo: {
    gap: 6,
  },
  mealResultName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
  },
  mealResultMacros: {
    fontSize: 13,
    color: '#6B7280',
  },
  selectedMealCard: {
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#10B981',
    gap: 12,
  },
  selectedMealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectedMealTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#059669',
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
  selectedMealName: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#047857',
  },
  selectedMealMacros: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#A7F3D0',
  },
  selectedMealMacroItem: {
    alignItems: 'center',
  },
  selectedMealMacroValue: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#047857',
  },
  selectedMealMacroLabel: {
    fontSize: 11,
    color: '#059669',
    marginTop: 2,
  },
  noResultsContainer: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: 8,
  },
  noResultsText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  noResultsHint: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  searchHintText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#111827',
    marginTop: 12,
  },
  searchHintSubtext: {
    fontSize: 14,
    color: '#6B7280',
  },
  customFoodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  customFoodTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
  },
  macroInputsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  macroInputColumn: {
    flex: 1,
  },
  macroInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    color: '#111827',
  },
  createCustomButton: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  createCustomButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  mealResultNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap' as const,
  },
  customBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  customBadgeText: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: '#D97706',
    textTransform: 'uppercase' as const,
  },
  typeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  mealBadge: {
    backgroundColor: '#DBEAFE',
  },
  foodBadge: {
    backgroundColor: '#DCFCE7',
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '600' as const,
    textTransform: 'uppercase' as const,
  },
  addCustomFoodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginTop: 16,
    borderWidth: 2,
    borderColor: '#10B981',
    borderStyle: 'dashed' as const,
  },
  addCustomFoodButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#10B981',
  },
});
