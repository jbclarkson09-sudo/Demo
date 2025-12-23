export type Goal = 'lose' | 'maintain' | 'gain' | 'recomposition' | 'strength' | 'endurance' | 'powerbuilding' | 'bodybuilding';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active';
export type Gender = 'male' | 'female';
export type Metabolism = 'clinically_slow' | 'slow' | 'average' | 'fast' | 'clinically_fast';
export type UnitPreference = 'metric' | 'imperial';
export type SubscriptionTier = 'free' | 'pro';
export type WorkoutSplit = 'full_body' | 'upper_lower' | 'push_pull_legs' | 'bro_split' | 'custom';

export type WorkoutPreference = 'strength' | 'hypertrophy' | 'endurance' | 'power' | 'balanced';



export interface MedicalCondition {
  id: string;
  name: string;
}

export interface InjuryArea {
  id: string;
  area: 'shoulder' | 'lower_back' | 'knee' | 'wrist' | 'elbow' | 'hip' | 'neck' | 'ankle' | 'other';
  severity: 'mild' | 'moderate' | 'severe';
  description?: string;
}

export interface UserProfile {
  id: string;
  username?: string;
  nickname?: string;
  password?: string;
  email?: string;
  profilePicURL?: string;
  fullName?: string;
  pronouns?: 'he/him' | 'she/her' | 'they/them' | string;
  birthdate?: string;
  age: number;
  gender: Gender;
  weight: number;
  height: number;
  goals: Goal[];
  additionalGoals?: Goal[];
  activityLevel: ActivityLevel;
  metabolism: Metabolism;
  bodyfat?: number;
  manualBodyfat?: boolean;
  bmi?: number;
  targetWeight?: number;
  unitPreference: UnitPreference;
  selectedAmenities: string[];
  workoutSplit: WorkoutSplit;
  daysPerWeek: number;
  medicalConditions: MedicalCondition[];
  injuries?: InjuryArea[];
  referralCode: string;
  referredBy?: string;
  subscriptionTier: SubscriptionTier;
  subscriptionExpiresAt?: string;
  healthSyncEnabled: boolean;
  customMacros?: Macros;
  createdAt: string;
  proWeekGranted?: boolean;
  favoriteLift?: string;


  dailyActivityLevel?: 'low' | 'moderate' | 'high';
  dailyMovement?: 'low' | 'moderate' | 'high';
  workoutPreference?: WorkoutPreference;
  planPreferences?: PlanPreferences;
  currentPlan?: WorkoutPlan;
  workoutDuration?: number;
  preferredSplit?: string;
}

export interface Macros {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface DailyLog {
  date: string;
  meals: Meal[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
  caloriesBurned: number;
  steps?: number;
  heartRate?: number;
}

export interface ProgressEntry {
  date: string;
  weight: number;
  bodyfat?: number;
  notes?: string;
}

export interface Subscription {
  tier: SubscriptionTier;
  startedAt: string;
  expiresAt?: string;
}

export interface Meal {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  time: string;
}

export interface PlanPreferences {
  focusAreas?: string[];
  trainingStyle?: 'simple' | 'advanced' | 'scientific';
  volumePreference?: 'low' | 'moderate' | 'high';
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description: string;
  split: WorkoutSplit;
  days: WorkoutDay[];
  generatedAt: string;
}

export interface WorkoutDay {
  dayName: string;
  exercises: Exercise[];
  duration?: number;
  focusMuscles?: string[];
  workoutType?: 'push' | 'pull' | 'legs' | 'upper' | 'lower' | 'full' | 'chest' | 'back' | 'shoulders' | 'arms' | 'rest' | 'custom';
}

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  rest: string;
  notes?: string;
  performanceCues?: PerformanceCue[];
}

export interface PerformanceCue {
  id: string;
  title: string;
  description: string;
}
