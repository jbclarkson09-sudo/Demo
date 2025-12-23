export interface NutritionData {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
}

export interface FoodSearchResult {
  fdcId: string;
  description: string;
  dataType: string;
  brandName?: string;
  servingSize?: number;
  servingSizeUnit?: string;
}

export interface ParsedIngredient {
  name: string;
  quantity: number;
  unit: string;
}

const USDA_API_BASE_URL = 'https://api.nal.usda.gov/fdc/v1';
const USDA_API_KEY = 'DEMO_KEY';

const COMMON_UNIT_CONVERSIONS: Record<string, Record<string, number>> = {
  g: {
    g: 1,
    kg: 1000,
    oz: 28.35,
    lb: 453.59,
  },
  ml: {
    ml: 1,
    l: 1000,
    cup: 240,
    tbsp: 15,
    tsp: 5,
    'fl oz': 29.57,
  },
  piece: {
    piece: 1,
    pieces: 1,
    whole: 1,
    medium: 1,
    large: 1.5,
    small: 0.7,
  },
};

const COMMON_FOODS_DATABASE: Record<string, { per100g: NutritionData; defaultUnit: string }> = {
  'rice': {
    per100g: { calories: 130, protein: 2.7, carbs: 28, fats: 0.3, fiber: 0.4, sugar: 0.1, sodium: 1 },
    defaultUnit: 'g',
  },
  'white rice': {
    per100g: { calories: 130, protein: 2.7, carbs: 28, fats: 0.3, fiber: 0.4, sugar: 0.1, sodium: 1 },
    defaultUnit: 'g',
  },
  'brown rice': {
    per100g: { calories: 112, protein: 2.6, carbs: 24, fats: 0.9, fiber: 1.8, sugar: 0.4, sodium: 5 },
    defaultUnit: 'g',
  },
  'chicken breast': {
    per100g: { calories: 165, protein: 31, carbs: 0, fats: 3.6, fiber: 0, sugar: 0, sodium: 74 },
    defaultUnit: 'g',
  },
  'chicken': {
    per100g: { calories: 165, protein: 31, carbs: 0, fats: 3.6, fiber: 0, sugar: 0, sodium: 74 },
    defaultUnit: 'g',
  },
  'beef': {
    per100g: { calories: 250, protein: 26, carbs: 0, fats: 15, fiber: 0, sugar: 0, sodium: 72 },
    defaultUnit: 'g',
  },
  'salmon': {
    per100g: { calories: 208, protein: 20, carbs: 0, fats: 13, fiber: 0, sugar: 0, sodium: 59 },
    defaultUnit: 'g',
  },
  'egg': {
    per100g: { calories: 143, protein: 13, carbs: 1.1, fats: 9.5, fiber: 0, sugar: 1.1, sodium: 124 },
    defaultUnit: 'g',
  },
  'eggs': {
    per100g: { calories: 143, protein: 13, carbs: 1.1, fats: 9.5, fiber: 0, sugar: 1.1, sodium: 124 },
    defaultUnit: 'g',
  },
  'apple': {
    per100g: { calories: 52, protein: 0.3, carbs: 14, fats: 0.2, fiber: 2.4, sugar: 10, sodium: 1 },
    defaultUnit: 'g',
  },
  'banana': {
    per100g: { calories: 89, protein: 1.1, carbs: 23, fats: 0.3, fiber: 2.6, sugar: 12, sodium: 1 },
    defaultUnit: 'g',
  },
  'orange': {
    per100g: { calories: 47, protein: 0.9, carbs: 12, fats: 0.1, fiber: 2.4, sugar: 9, sodium: 0 },
    defaultUnit: 'g',
  },
  'broccoli': {
    per100g: { calories: 34, protein: 2.8, carbs: 7, fats: 0.4, fiber: 2.6, sugar: 1.7, sodium: 33 },
    defaultUnit: 'g',
  },
  'spinach': {
    per100g: { calories: 23, protein: 2.9, carbs: 3.6, fats: 0.4, fiber: 2.2, sugar: 0.4, sodium: 79 },
    defaultUnit: 'g',
  },
  'potato': {
    per100g: { calories: 77, protein: 2, carbs: 17, fats: 0.1, fiber: 2.1, sugar: 0.8, sodium: 6 },
    defaultUnit: 'g',
  },
  'sweet potato': {
    per100g: { calories: 86, protein: 1.6, carbs: 20, fats: 0.1, fiber: 3, sugar: 4.2, sodium: 55 },
    defaultUnit: 'g',
  },
  'carrot': {
    per100g: { calories: 41, protein: 0.9, carbs: 10, fats: 0.2, fiber: 2.8, sugar: 4.7, sodium: 69 },
    defaultUnit: 'g',
  },
  'tomato': {
    per100g: { calories: 18, protein: 0.9, carbs: 3.9, fats: 0.2, fiber: 1.2, sugar: 2.6, sodium: 5 },
    defaultUnit: 'g',
  },
  'pasta': {
    per100g: { calories: 131, protein: 5, carbs: 25, fats: 1.1, fiber: 1.8, sugar: 0.6, sodium: 1 },
    defaultUnit: 'g',
  },
  'bread': {
    per100g: { calories: 265, protein: 9, carbs: 49, fats: 3.2, fiber: 2.7, sugar: 5, sodium: 491 },
    defaultUnit: 'g',
  },
  'oatmeal': {
    per100g: { calories: 68, protein: 2.4, carbs: 12, fats: 1.4, fiber: 1.7, sugar: 0.5, sodium: 49 },
    defaultUnit: 'g',
  },
  'milk': {
    per100g: { calories: 61, protein: 3.2, carbs: 4.8, fats: 3.3, fiber: 0, sugar: 5.1, sodium: 44 },
    defaultUnit: 'ml',
  },
  'yogurt': {
    per100g: { calories: 59, protein: 10, carbs: 3.6, fats: 0.4, fiber: 0, sugar: 3.2, sodium: 36 },
    defaultUnit: 'g',
  },
  'cheese': {
    per100g: { calories: 402, protein: 25, carbs: 1.3, fats: 33, fiber: 0, sugar: 0.5, sodium: 621 },
    defaultUnit: 'g',
  },
  'peanut butter': {
    per100g: { calories: 588, protein: 25, carbs: 20, fats: 50, fiber: 6, sugar: 9, sodium: 476 },
    defaultUnit: 'g',
  },
  'almond': {
    per100g: { calories: 579, protein: 21, carbs: 22, fats: 50, fiber: 12, sugar: 4.4, sodium: 1 },
    defaultUnit: 'g',
  },
  'almonds': {
    per100g: { calories: 579, protein: 21, carbs: 22, fats: 50, fiber: 12, sugar: 4.4, sodium: 1 },
    defaultUnit: 'g',
  },
  'olive oil': {
    per100g: { calories: 884, protein: 0, carbs: 0, fats: 100, fiber: 0, sugar: 0, sodium: 2 },
    defaultUnit: 'ml',
  },
  'avocado': {
    per100g: { calories: 160, protein: 2, carbs: 8.5, fats: 15, fiber: 6.7, sugar: 0.7, sodium: 7 },
    defaultUnit: 'g',
  },
  'tuna': {
    per100g: { calories: 132, protein: 28, carbs: 0, fats: 1.3, fiber: 0, sugar: 0, sodium: 47 },
    defaultUnit: 'g',
  },
  'shrimp': {
    per100g: { calories: 99, protein: 24, carbs: 0.2, fats: 0.3, fiber: 0, sugar: 0, sodium: 111 },
    defaultUnit: 'g',
  },
  'turkey': {
    per100g: { calories: 189, protein: 29, carbs: 0, fats: 7.4, fiber: 0, sugar: 0, sodium: 70 },
    defaultUnit: 'g',
  },
  'pork': {
    per100g: { calories: 242, protein: 27, carbs: 0, fats: 14, fiber: 0, sugar: 0, sodium: 62 },
    defaultUnit: 'g',
  },
  'tofu': {
    per100g: { calories: 76, protein: 8, carbs: 1.9, fats: 4.8, fiber: 0.3, sugar: 0.6, sodium: 7 },
    defaultUnit: 'g',
  },
  'quinoa': {
    per100g: { calories: 120, protein: 4.4, carbs: 21, fats: 1.9, fiber: 2.8, sugar: 0.9, sodium: 7 },
    defaultUnit: 'g',
  },
  'lentils': {
    per100g: { calories: 116, protein: 9, carbs: 20, fats: 0.4, fiber: 7.9, sugar: 1.8, sodium: 2 },
    defaultUnit: 'g',
  },
  'chickpeas': {
    per100g: { calories: 164, protein: 8.9, carbs: 27, fats: 2.6, fiber: 7.6, sugar: 4.8, sodium: 7 },
    defaultUnit: 'g',
  },
  'beans': {
    per100g: { calories: 127, protein: 8.7, carbs: 23, fats: 0.5, fiber: 6.4, sugar: 0.3, sodium: 1 },
    defaultUnit: 'g',
  },
  'strawberry': {
    per100g: { calories: 32, protein: 0.7, carbs: 7.7, fats: 0.3, fiber: 2, sugar: 4.9, sodium: 1 },
    defaultUnit: 'g',
  },
  'strawberries': {
    per100g: { calories: 32, protein: 0.7, carbs: 7.7, fats: 0.3, fiber: 2, sugar: 4.9, sodium: 1 },
    defaultUnit: 'g',
  },
  'blueberry': {
    per100g: { calories: 57, protein: 0.7, carbs: 14, fats: 0.3, fiber: 2.4, sugar: 10, sodium: 1 },
    defaultUnit: 'g',
  },
  'blueberries': {
    per100g: { calories: 57, protein: 0.7, carbs: 14, fats: 0.3, fiber: 2.4, sugar: 10, sodium: 1 },
    defaultUnit: 'g',
  },
  'grapes': {
    per100g: { calories: 69, protein: 0.7, carbs: 18, fats: 0.2, fiber: 0.9, sugar: 15, sodium: 2 },
    defaultUnit: 'g',
  },
  'watermelon': {
    per100g: { calories: 30, protein: 0.6, carbs: 8, fats: 0.2, fiber: 0.4, sugar: 6, sodium: 1 },
    defaultUnit: 'g',
  },
};

export function parseIngredient(input: string): ParsedIngredient | null {
  const cleanInput = input.trim().toLowerCase();
  
  const patterns = [
    /^(\d+(?:\.\d+)?)\s*(g|kg|oz|lb|ml|l|cup|cups|tbsp|tsp|tablespoon|tablespoons|teaspoon|teaspoons)?\s*(.+)$/,
    /^(\d+(?:\.\d+)?)\s*(.+)$/,
  ];

  for (const pattern of patterns) {
    const match = cleanInput.match(pattern);
    if (match) {
      const quantity = parseFloat(match[1]);
      let unit = match[2] || 'piece';
      let name = match[3] || match[2];

      if (unit === 'tablespoon' || unit === 'tablespoons') unit = 'tbsp';
      if (unit === 'teaspoon' || unit === 'teaspoons') unit = 'tsp';
      if (unit === 'cups') unit = 'cup';

      name = name.trim();

      return { name, quantity, unit };
    }
  }

  if (cleanInput) {
    return { name: cleanInput, quantity: 1, unit: 'piece' };
  }

  return null;
}

function normalizeUnit(unit: string, targetUnit: string): number {
  const unitLower = unit.toLowerCase();
  const targetLower = targetUnit.toLowerCase();

  if (unitLower === targetLower) return 1;

  for (const baseUnit in COMMON_UNIT_CONVERSIONS) {
    const conversions = COMMON_UNIT_CONVERSIONS[baseUnit];
    if (conversions[unitLower] && conversions[targetLower]) {
      return conversions[unitLower] / conversions[targetLower];
    }
  }

  if (targetLower === 'g' || targetLower === 'ml') {
    const volumeToWeight: Record<string, number> = {
      'cup': 240,
      'tbsp': 15,
      'tsp': 5,
    };
    if (volumeToWeight[unitLower]) {
      return volumeToWeight[unitLower];
    }
  }

  return 1;
}

function scaleNutrition(nutrition: NutritionData, multiplier: number): NutritionData {
  return {
    calories: Math.round(nutrition.calories * multiplier),
    protein: Math.round(nutrition.protein * multiplier * 10) / 10,
    carbs: Math.round(nutrition.carbs * multiplier * 10) / 10,
    fats: Math.round(nutrition.fats * multiplier * 10) / 10,
    fiber: nutrition.fiber ? Math.round(nutrition.fiber * multiplier * 10) / 10 : undefined,
    sugar: nutrition.sugar ? Math.round(nutrition.sugar * multiplier * 10) / 10 : undefined,
    sodium: nutrition.sodium ? Math.round(nutrition.sodium * multiplier) : undefined,
  };
}

export async function searchFoodUSDA(query: string): Promise<FoodSearchResult[]> {
  try {
    const response = await fetch(
      `${USDA_API_BASE_URL}/foods/search?query=${encodeURIComponent(query)}&pageSize=10&api_key=${USDA_API_KEY}`
    );

    if (!response.ok) {
      console.warn('USDA API request failed, using local database');
      return [];
    }

    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.warn('USDA API returned non-JSON response, using local database');
      return [];
    }

    const data = await response.json();
    
    return (data.foods || []).map((food: any) => ({
      fdcId: food.fdcId.toString(),
      description: food.description,
      dataType: food.dataType,
      brandName: food.brandName,
      servingSize: food.servingSize,
      servingSizeUnit: food.servingSizeUnit,
    }));
  } catch (error) {
    console.error('Error searching USDA food database:', error);
    return [];
  }
}

export async function getFoodDetailsUSDA(fdcId: string): Promise<NutritionData | null> {
  try {
    const response = await fetch(
      `${USDA_API_BASE_URL}/food/${fdcId}?api_key=${USDA_API_KEY}`
    );

    if (!response.ok) {
      return null;
    }

    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.warn('USDA API returned non-JSON response');
      return null;
    }

    const data = await response.json();
    const nutrients = data.foodNutrients || [];

    const getNutrient = (nutrientId: number): number => {
      const nutrient = nutrients.find((n: any) => n.nutrient?.id === nutrientId);
      return nutrient?.amount || 0;
    };

    return {
      calories: getNutrient(1008),
      protein: getNutrient(1003),
      carbs: getNutrient(1005),
      fats: getNutrient(1004),
      fiber: getNutrient(1079) || undefined,
      sugar: getNutrient(2000) || undefined,
      sodium: getNutrient(1093) || undefined,
    };
  } catch (error) {
    console.error('Error fetching food details from USDA:', error);
    return null;
  }
}

function searchLocalDatabase(ingredientName: string): { per100g: NutritionData; defaultUnit: string } | null {
  const nameLower = ingredientName.toLowerCase().trim();
  
  if (COMMON_FOODS_DATABASE[nameLower]) {
    return COMMON_FOODS_DATABASE[nameLower];
  }

  for (const [foodName, data] of Object.entries(COMMON_FOODS_DATABASE)) {
    if (nameLower.includes(foodName) || foodName.includes(nameLower)) {
      return data;
    }
  }

  return null;
}

export async function calculateNutrition(ingredientInput: string): Promise<NutritionData | null> {
  const parsed = parseIngredient(ingredientInput);
  
  if (!parsed) {
    console.error('Failed to parse ingredient:', ingredientInput);
    return null;
  }

  console.log('Parsed ingredient:', parsed);

  const localFood = searchLocalDatabase(parsed.name);
  
  if (localFood) {
    console.log('Found in local database:', parsed.name);
    
    const targetUnit = localFood.defaultUnit;
    let amountIn100g = parsed.quantity;

    if (parsed.unit !== targetUnit) {
      const conversion = normalizeUnit(parsed.unit, targetUnit);
      amountIn100g = parsed.quantity * conversion;
      console.log(`Converted ${parsed.quantity}${parsed.unit} to ${amountIn100g}${targetUnit}`);
    }

    if (parsed.unit === 'piece' || parsed.unit === 'pieces' || parsed.unit === 'whole') {
      const averageWeights: Record<string, number> = {
        'apple': 182,
        'banana': 118,
        'orange': 131,
        'egg': 50,
        'eggs': 50,
        'potato': 173,
        'sweet potato': 130,
        'carrot': 61,
        'tomato': 123,
      };

      const weight = averageWeights[parsed.name] || 100;
      amountIn100g = (parsed.quantity * weight);
      console.log(`Using average weight for ${parsed.name}: ${weight}g per piece`);
    }

    const multiplier = amountIn100g / 100;
    return scaleNutrition(localFood.per100g, multiplier);
  }

  try {
    console.log('Searching USDA API for:', parsed.name);
    const searchResults = await searchFoodUSDA(parsed.name);
    
    if (searchResults.length > 0) {
      const firstResult = searchResults[0];
      console.log('Found in USDA:', firstResult.description);
      
      const nutrition = await getFoodDetailsUSDA(firstResult.fdcId);
      
      if (nutrition) {
        let amountIn100g = parsed.quantity;

        if (parsed.unit !== 'g' && parsed.unit !== 'ml') {
          const conversion = normalizeUnit(parsed.unit, 'g');
          amountIn100g = parsed.quantity * conversion;
        }

        const multiplier = amountIn100g / 100;
        return scaleNutrition(nutrition, multiplier);
      }
    }
  } catch (error) {
    console.error('Error fetching from USDA API:', error);
  }

  console.warn('Could not find nutrition data for:', ingredientInput);
  return null;
}

export async function calculateMultipleIngredients(ingredients: string[]): Promise<NutritionData> {
  const results = await Promise.all(
    ingredients.map(ingredient => calculateNutrition(ingredient))
  );

  const total: NutritionData = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    fiber: 0,
    sugar: 0,
    sodium: 0,
  };

  results.forEach(result => {
    if (result) {
      total.calories += result.calories;
      total.protein += result.protein;
      total.carbs += result.carbs;
      total.fats += result.fats;
      if (result.fiber) total.fiber! += result.fiber;
      if (result.sugar) total.sugar! += result.sugar;
      if (result.sodium) total.sodium! += result.sodium;
    }
  });

  total.protein = Math.round(total.protein * 10) / 10;
  total.carbs = Math.round(total.carbs * 10) / 10;
  total.fats = Math.round(total.fats * 10) / 10;
  if (total.fiber) total.fiber = Math.round(total.fiber * 10) / 10;
  if (total.sugar) total.sugar = Math.round(total.sugar * 10) / 10;

  return total;
}
