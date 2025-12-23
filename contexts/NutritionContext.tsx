import createContextHook from '@nkzw/create-context-hook';
import { useState, useCallback, useMemo, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import mealDatabase from '@/mocks/mealDatabase.json';
import foodsDatabase from '@/mocks/foodsDatabase.json';

export interface MealItem {
  mealName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface FoodItem {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  isCustom?: boolean;
}

export type SearchResultItem = (MealItem | FoodItem) & {
  type: 'meal' | 'food';
};

export const [NutritionProvider, useNutrition] = createContextHook(() => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<SearchResultItem | null>(null);
  const [customFoods, setCustomFoods] = useState<FoodItem[]>([]);

  const loadCustomFoods = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('custom_foods');
      if (stored) {
        setCustomFoods(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading custom foods:', error);
    }
  }, []);

  useEffect(() => {
    loadCustomFoods();
  }, [loadCustomFoods]);

  const addCustomFood = useCallback(async (food: Omit<FoodItem, 'isCustom'>) => {
    const newFood: FoodItem = { ...food, isCustom: true };
    const updated = [...customFoods, newFood];
    setCustomFoods(updated);
    
    try {
      await AsyncStorage.setItem('custom_foods', JSON.stringify(updated));
    } catch (error) {
      console.error('Error saving custom food:', error);
    }
    
    return newFood;
  }, [customFoods]);

  const [isDeletingFood, setIsDeletingFood] = useState(false);

  const deleteCustomFood = useCallback(async (foodName: string) => {
    if (isDeletingFood) {
      console.log('⚠️ Delete operation already in progress');
      return;
    }
    
    setIsDeletingFood(true);
    console.log('🗑️ Deleting custom food:', foodName);
    
    const originalFoods = [...customFoods];
    const originalSelectedItem = selectedItem;
    const updated = customFoods.filter(f => f.name !== foodName);
    
    setCustomFoods(updated);
    
    if (selectedItem && selectedItem.type === 'food' && (selectedItem as FoodItem).name === foodName) {
      setSelectedItem(null);
    }
    
    try {
      await AsyncStorage.setItem('custom_foods', JSON.stringify(updated));
      console.log('✅ Food deleted successfully:', foodName);
      return { success: true };
    } catch (error) {
      console.error('❌ Delete failed - rolling back:', error);
      
      setCustomFoods(originalFoods);
      setSelectedItem(originalSelectedItem);
      
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    } finally {
      setIsDeletingFood(false);
    }
  }, [customFoods, selectedItem, isDeletingFood]);

  const searchResults = useMemo((): SearchResultItem[] => {
    if (!searchQuery.trim()) return [];
    
    const lowerQuery = searchQuery.toLowerCase();
    const results: SearchResultItem[] = [];
    
    const matchingFoods = [...foodsDatabase, ...customFoods].filter(food => 
      food.name.toLowerCase().includes(lowerQuery)
    );
    
    matchingFoods.forEach(food => {
      results.push({
        ...food,
        type: 'food' as const,
      });
    });
    
    const matchingMeals = mealDatabase.filter(meal => 
      meal.mealName.toLowerCase().includes(lowerQuery)
    );
    
    matchingMeals.forEach(meal => {
      results.push({
        ...meal,
        type: 'meal' as const,
      });
    });
    
    return results.slice(0, 30);
  }, [searchQuery, customFoods]);

  const selectItem = useCallback((item: SearchResultItem) => {
    setSelectedItem(item);
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedItem(null);
    setSearchQuery('');
  }, []);

  const updateSearchQuery = useCallback((query: string) => {
    setSearchQuery(query);
    setSelectedItem(null);
  }, []);

  return useMemo(() => ({
    searchQuery,
    updateSearchQuery,
    searchResults,
    selectedItem,
    selectItem,
    clearSelection,
    customFoods,
    addCustomFood,
    deleteCustomFood,
    isDeletingFood,
  }), [
    searchQuery,
    updateSearchQuery,
    searchResults,
    selectedItem,
    selectItem,
    clearSelection,
    customFoods,
    addCustomFood,
    deleteCustomFood,
    isDeletingFood,
  ]);
});
