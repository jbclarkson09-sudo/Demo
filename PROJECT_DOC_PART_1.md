# PROJECT DOCUMENTATION - PART 1

**Project Name:** Unnamed Fitness Tracking Demo App  
**Version:** 1.0.0  
**Framework:** React Native + Expo Router (v53)  
**Language:** TypeScript

---

## TABLE OF CONTENTS
1. [Configuration Files](#configuration-files)
2. [Core Application Structure](#core-application-structure)
3. [Type Definitions](#type-definitions)
4. [Utilities](#utilities)
5. [Contexts & State Management](#contexts--state-management)
6. [Screens & UI](#screens--ui)
7. [Mock Data](#mock-data)

---

## CONFIGURATION FILES

### 1. `app.json`
**Purpose:** Expo configuration and metadata

**Key Settings:**
- **App Name:** "Unnamed Fitness Tracking Demo App"
- **Slug:** `unnamed-fitness-tracking-demo-app` (Note: Bundle IDs remain as `app.rork.fitgoal-tracker-p4f9ls1` for backwards compatibility)
- **Bundle IDs:**
  - iOS: `app.rork.fitgoal-tracker-p4f9ls1`
  - Android: `app.rork.fitgoal-tracker-p4f9ls1`
- **Permissions:**
  - READ_EXTERNAL_STORAGE
  - WRITE_EXTERNAL_STORAGE
  - INTERNET
- **New Architecture:** Enabled
- **Typed Routes:** Enabled (experimental)

**Status:** App name successfully updated to "Unnamed Fitness Tracking Demo App"

---

### 2. `package.json`
**Purpose:** Node dependencies and build scripts

**Dependencies:**
- **UI/Navigation:** `expo-router`, `react-native-screens`, `react-native-safe-area-context`
- **State Management:** `@tanstack/react-query`, `zustand`, `@nkzw/create-context-hook`
- **Storage:** `@react-native-async-storage/async-storage`
- **UI Components:** `lucide-react-native`, `expo-linear-gradient`, `react-native-svg`
- **Image/Media:** `expo-image`, `expo-image-picker`, `expo-sharing`
- **Form Controls:** `@react-native-community/slider`, `@react-native-picker/picker`

**Scripts:**
- `start`: Start tunnel development server
- `start-web`: Start web preview
- `lint`: Run ESLint

---

### 3. `tsconfig.json`
**Purpose:** TypeScript configuration

**Key Settings:**
- Extends `expo/tsconfig.base`
- **Strict Mode:** Enabled
- **Path Mapping:** `@/*` maps to project root
- Includes all `.ts` and `.tsx` files

---

### 4. `.gitignore`
**Purpose:** Git exclusion rules

**Excluded:**
- Node modules
- Expo build artifacts
- Native certificates
- Environment variables
- TypeScript build info

---

### 5. `eslint.config.js`
**Purpose:** Code linting configuration

**Settings:**
- Uses Expo flat config
- Ignores `dist/*` directory

---

## CORE APPLICATION STRUCTURE

### 6. `constants/colors.ts`
**Purpose:** Color theme definitions

**Current Implementation:**
```typescript
light: {
  text: "#000",
  background: "#fff",
  tint: "#2f95dc",
  tabIconDefault: "#ccc",
  tabIconSelected: "#2f95dc"
}
```

**Note:** Only light theme defined; dark mode not implemented

---

### 7. `app/_layout.tsx`
**Purpose:** Root application layout with routing logic

**Key Features:**
- **Provider Hierarchy:**
  1. QueryClientProvider
  2. ReferralLinkProvider
  3. AuthContextProvider
  4. UserProvider
  5. SubscriptionProvider
  6. PRTrackerProvider
  7. ProgressPhotoProvider
  8. SupplementProvider
  9. WeightTrackerProvider
  10. DailyTrackerProvider
  11. NotificationProvider
  12. HealthSyncProvider

- **Routing Logic:**
  - Checks authentication status
  - Verifies onboarding completion
  - Routes to appropriate screen:
    - `/welcome` - Not authenticated
    - `/welcome-intro` - Authenticated but no onboarding
    - `/(tabs)` - Authenticated with completed onboarding

- **Protected Routes:**
  - Most routes require authentication
  - Public routes: `welcome`, `signup`, `claim-referral`

---

### 8. `app/(tabs)/_layout.tsx`
**Purpose:** Tab navigation configuration

**Tabs:**
1. **Home** (index) - Dashboard
2. **Nutrition** - Meal tracking
3. **Workouts** - Exercise plans
4. **Profile** - User profile
5. **Settings** - App settings

**Styling:**
- Active: `#8B5CF6` (Purple)
- Inactive: `#9CA3AF` (Gray)
- Background: White
- Icons: Lucide React Native

---

## TYPE DEFINITIONS

### 9. `types/user.ts`
**Purpose:** Core user data structures

**Key Types:**

**Goal Types:**
- `'lose'` | `'maintain'` | `'gain'` | `'recomposition'` | `'strength'` | `'endurance'` | `'powerbuilding'` | `'bodybuilding'`

**UserProfile Interface:**
```typescript
{
  id: string;
  username?: string;
  age: number;
  gender: 'male' | 'female';
  weight: number;
  height: number;
  goals: Goal[];
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active';
  metabolism: 'clinically_slow' | 'slow' | 'average' | 'fast' | 'clinically_fast';
  unitPreference: 'metric' | 'imperial';
  selectedAmenities: string[];
  workoutSplit: 'full_body' | 'upper_lower' | 'push_pull_legs' | 'bro_split' | 'custom';
  daysPerWeek: number;
  medicalConditions: MedicalCondition[];
  injuries?: InjuryArea[];
  subscriptionTier: 'free' | 'pro';
  healthSyncEnabled: boolean;
  // ...additional fields
}
```

**Medical & Injury Types:**
```typescript
MedicalCondition: {
  id: string;
  name: string;
}

InjuryArea: {
  id: string;
  area: 'shoulder' | 'lower_back' | 'knee' | 'wrist' | 'elbow' | 'hip' | 'neck' | 'ankle' | 'other';
  severity: 'mild' | 'moderate' | 'severe';
  description?: string;
}
```

---

## UTILITIES

### 10. `utils/calculator.ts`
**Purpose:** Body composition and macro calculations

**Key Functions:**

1. **`calculateBMI(weight, height, unitPreference)`**
   - Calculates Body Mass Index
   - Supports metric and imperial units
   - Returns rounded to 1 decimal place

2. **`estimateBodyFatPercentage(weight, height, age, gender, unitPreference)`**
   - Formula-based estimation
   - Different calculations for male/female
   - Returns value between 3-50%

3. **`calculateBMRWithBodyFat(weight, bodyfat, height, age, gender, unitPreference)`**
   - Basal Metabolic Rate calculation
   - Uses Katch-McArdle formula if body fat provided
   - Falls back to Mifflin-St Jeor equation

4. **`calculateTDEE(bmr, activityLevel, dailyActivityLevel, metabolism)`**
   - Total Daily Energy Expenditure
   - Applies activity multipliers:
     - Sedentary: 1.2
     - Light: 1.375
     - Moderate: 1.55
     - Active: 1.725
   - Adjusts for metabolism speed

5. **`calculateMacros(profile)`**
   - Dynamic macro calculation based on goals
   - Protein: 0.8-1.5g per lb bodyweight
   - Fats: 20-35% of calories
   - Carbs: Remainder of calorie budget
   - Adjusts for:
     - Primary goal (lose/gain/maintain)
     - Activity level
     - Metabolism type
     - Experience level

**Validation Functions:**
- `validateAge`: 13-120 years
- `validateBodyFat`: 1-80%
- `validateWeight`: 30-300kg / 66-661lb
- `validateHeight`: 100-272cm / 39-107in

---

## CONTEXTS & STATE MANAGEMENT

### 11. `contexts/UserContext.tsx`
**Purpose:** User profile and app data management

**State Structure:**
- User profile
- Macros (calculated)
- Daily logs
- Progress entries
- Weekly workout schedule
- Onboarding status

**Key Functions:**

1. **`saveProfile(newProfile)`**
   - Saves user profile to AsyncStorage
   - Marks onboarding complete
   - Triggers macro recalculation

2. **`updateProfile(updates)`**
   - Partial profile updates
   - Handles unit conversion automatically
   - Validates onboarding completion

3. **`addMeal(meal)`**
   - Adds meal to daily log
   - Recalculates totals
   - Updates AsyncStorage

4. **`getTodayLog()`**
   - Returns current day's tracking data
   - Initializes if not exists

5. **`updateDaySchedule(day, schedule)`**
   - Updates weekly workout plan
   - Persists to storage

**Storage Keys:**
- `@fitness_user_profile_{userId}`
- `@fitness_daily_logs_{userId}`
- `@fitness_progress_{userId}`
- `@fitness_weekly_schedule_{userId}`
- `@fitness_onboarding_completed_{userId}`

---

### 12. `contexts/AuthContext.tsx`
**Purpose:** Authentication and session management

**Auth Types:**
- Email/Password
- Google OAuth (simulated)
- Apple Sign In (simulated)
- Guest Mode

**Key Features:**

1. **Token-Based Sessions:**
   - 30-day expiration
   - Auto-refresh on app launch
   - Secure token storage

2. **Account Storage:**
   - Hashed passwords (simple hash, production should use bcrypt)
   - Username uniqueness checks
   - Account linking support

3. **Guest Mode:**
   - Multiple guest profiles
   - Session switching
   - Data isolation
   - Auto-cleanup on logout

4. **Special Developer Account:**
   - Username: `jj`
   - Password: `jsjsjsjsj`
   - Auto-creates Pro profile
   - Instant access

**Storage Keys:**
- `@fitness_auth`: Current user
- `@fitness_auth_token`: Session token
- `@fitness_accounts`: All accounts
- `@fitness_guest_sessions`: Guest profiles
- `@fitness_referral_state`: Referral tracking

---

## SCREENS & UI

### 13. `app/(tabs)/index.tsx`
**Purpose:** Home dashboard screen

**Features:**

1. **Today's Overview:**
   - Net calories (eaten - burned)
   - Macro progress rings
   - Meal summary

2. **Streak Tracking:**
   - Current workout streak
   - Total workouts
   - Longest streak
   - Weekly goal progress

3. **Rest Day Recommendations:**
   - Based on workout frequency
   - Severity levels (low/medium/high)
   - Smart recovery tips

4. **Quick Actions:**
   - Log meal
   - Start workout
   - Update stats

5. **Date Navigation:**
   - View historical data
   - Jump to specific dates
   - Navigate day-by-day

6. **Health Sync Integration:**
   - Manual sync button
   - Auto-sync when enabled
   - Shows sync status

**Refresh Control:** Pull to refresh data and health sync

---

### 14. `app/(tabs)/nutrition.tsx`
**Purpose:** Meal tracking and nutrition management

**Features:**

1. **Daily Progress:**
   - Calorie progress bar
   - Macro cards (Protein, Carbs, Fats)
   - Visual progress indicators

2. **Meal Categories:**
   - Breakfast
   - Lunch
   - Dinner
   - Snacks

3. **Add Meal Modal:**
   - Manual entry form
   - Barcode scanner placeholder (simulated)
   - Macros input (calories, protein, carbs, fats)

4. **Date Navigation:**
   - View past/future days
   - Quick jump to dates
   - "Go to Today" button

5. **Meal Management:**
   - Delete meals
   - View meal details
   - Time stamps

**Restrictions:**
- Cannot add meals to future dates
- Refresh to reload data

---

### 15. `app/(tabs)/workouts.tsx`
**Purpose:** Workout plan management

**Features:**

1. **Adaptive Workout Plans:**
   - Generated based on user profile
   - Equipment-aware
   - Injury-safe exercises
   - Experience-adjusted volume

2. **Weekly Schedule:**
   - Drag-free calendar view
   - Edit mode for reassignment
   - Rest day management

3. **Workout Customization:**
   - Duration adjustment (30-90+ min)
   - Focus muscle selection
   - Exercise swapping
   - Set/rep display

4. **Exercise Alternatives:**
   - Equipment-based swaps
   - Modal selection
   - Maintains workout structure

5. **"Surprise Me" Feature:**
   - Random workout regeneration
   - Maintains user constraints

6. **Warnings:**
   - Long sessions (>90 min)
   - Single-muscle overload (>45 min)

7. **Exercise Learning:**
   - How-to instructions
   - Form tips
   - Modal viewer

**Refresh:** Pull to regenerate plan

---

### 16. `app/(tabs)/profile.tsx`
**Purpose:** User profile and statistics

**Sections:**

1. **Header:**
   - Avatar
   - Username
   - Pro badge (if applicable)
   - Guest badge (if guest mode)

2. **Body Stats:**
   - Weight
   - Height
   - Body fat %
   - Age

3. **Daily Targets:**
   - Calories
   - Protein
   - Carbs
   - Fats

4. **Goals Section:**
   - Goal weight
   - Goal body fat
   - Macro targets

5. **Activity Info:**
   - Activity level
   - Primary goal
   - Secondary goals

6. **Guest Mode:**
   - Switch guest profiles
   - Session management
   - Data warning

**Links:**
- Edit Profile
- Weight Tracker
- Edit Goals

---

### 17. `app/(tabs)/settings.tsx`
**Purpose:** App settings and preferences

**Sections:**

1. **Account:**
   - Edit Profile
   - Change Username
   - Change Password
   - Medical & Injuries
   - Health Sync toggle

2. **Preferences:**
   - Notifications
   - Unit system (Metric/Imperial)
   - Themes (Pro feature)
   - Equipment editor

3. **Data:**
   - Export data (Pro feature)
   - Import data
   - Clear all data

4. **Pro Features:**
   - Rest Timer
   - PR Tracker
   - Progress Photos
   - Supplements

5. **Learn:**
   - Exercise Instructions
   - Training Facts
   - Why These Workouts

6. **Referral:**
   - Your referral code
   - Share with friends

7. **Support:**
   - Invite friends
   - Report problem
   - Help & feedback
   - About
   - Privacy & Terms
   - Developer Notes

**Special Handling:**
- Guest users: Limited features
- Health sync: Web not supported
- Pro features: Upgrade prompts

---

## MOCK DATA

### 18. `mocks/foods.ts`
**Purpose:** Sample food database for barcode scanning simulation

**Contains:** 35 common food items

**Structure:**
```typescript
{
  barcode: string;
  name: string;
  brand: string;
  servingSize: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
}
```

**Sample Foods:**
- Chicken Breast, Salmon, Ground Beef, Tuna
- Rice, Oatmeal, Pasta, Quinoa
- Greek Yogurt, Milk, Cheese
- Fruits: Banana, Apple, Orange, Berries
- Vegetables: Broccoli, Spinach, Carrots
- Nuts & Oils
- Protein Powder

**Functions:**
- `searchFoodByBarcode(barcode)`: Find by barcode
- `searchFoodByName(query)`: Search by name/brand

**Production Note:** Replace with API integration (Open Food Facts or USDA FoodData Central)

---

### 19. `mocks/workouts.ts`
**Purpose:** Sample workout plans

**Contains:**
- Fat Loss Beginner (3 days/week)
- Muscle Gain Beginner (4 days/week)
- Maintenance Intermediate (4 days/week)

**Workout Structure:**
```typescript
{
  name: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  goal: Goal;
  daysPerWeek: number;
  workouts: WorkoutDay[];
}
```

**WorkoutDay:**
```typescript
{
  day: string;
  focus: string;
  exercises: Exercise[];
}
```

**Exercise:**
```typescript
{
  name: string;
  sets: number;
  reps: string;
  rest: string;
}
```

**Note:** Used as fallback; actual workouts generated dynamically

---

## COMPONENTS

### 20. `components/ProgressRing.tsx`
**Purpose:** Circular progress indicator

**Props:**
- `size`: Ring diameter
- `strokeWidth`: Ring thickness
- `progress`: 0-1 completion
- `color`: Ring color
- `backgroundColor`: Track color
- `label`: Center label
- `value`: Center value
- `unit`: Value unit

**Implementation:**
- Uses `react-native-svg`
- Calculates circumference
- Animated stroke offset
- Centered text overlay

**Usage:** Macro progress, calorie tracking

---

## SCREENS (Continued)

### 21. `app/onboarding.tsx`
**Purpose:** Multi-step user onboarding

**Steps:**
1. Goals selection
2. Personal info (age, gender, weight, height)
3. Body composition (body fat %)
4. Daily activity level
5. Workout activity level
6. Metabolism type
7. Medical conditions & injuries
8. Favorite lift
9. Gym membership
10. Equipment availability
11. Workout preferences

**Features:**

- **Unit System Toggle:** Metric ↔ Imperial (auto-converts values)
- **Body Fat Info:** Expandable education section
- **Medical Conditions:** Pre-defined list + custom entry
- **Injuries:** Body area selection with severity
- **Equipment Selection:** Categorized by muscle group
- **Validation:** Age 13-120, required fields
- **Developer Redirect:** Triple-tap header to return to login

**Storage:**
- Saves to `@fitness_user_profile_{userId}`
- Sets `@fitness_onboarding_completed_{userId}` flag
- Creates referral code
- Initializes subscription status

---

### 22. `app/developer-notes.tsx`
**Purpose:** Implementation guide for production deployment

**Sections:**

1. **Google OAuth** - Setup OAuth credentials
2. **Pro Subscription** - Stripe or IAP integration
3. **Health Sync** - Apple Health / Google Fit
4. **Barcode Scanner** - Food database API
5. **Push Notifications** - APNs / FCM setup
6. **Data Export/Import** - Current implementation notes
7. **Referral System** - Backend API requirements
8. **Analytics** - Recommended providers
9. **Privacy & Compliance** - COPPA, GDPR, HIPAA
10. **Deployment Checklist** - Pre-launch tasks

**Format:** Code blocks with TODO markers

---

### 23. `app/subscription-checkout.tsx`
**Purpose:** Pro subscription purchase flow

**Plans:**
- **Monthly:** $4.99/month
- **Yearly:** $39.99/year (Save 33%)

**Pro Features:**
- Advanced analytics
- Progress photos
- PR tracker
- Rest timer
- Supplement tracker
- Custom themes
- Unlimited history
- Export data

**Implementation:**
- Simulated checkout (no real payment)
- Updates subscription tier immediately
- Sets expiration date
- Navigation to home on success

**Production Note:** Integrate with Stripe or App Store IAP

---

### 24. `app/welcome.tsx`
**Purpose:** Login screen

**Features:**

1. **Login Methods:**
   - Username + Password
   - Google Sign-In (simulated)
   - Apple Sign-In (simulated)

2. **Form:**
   - Username input (auto-lowercase)
   - Password input (toggle visibility)
   - Error display
   - Loading state

3. **Links:**
   - Forgot username
   - Forgot password
   - Sign up
   - Terms & Conditions
   - Privacy Policy

**Special Account:**
- Username: `jj`
- Password: `jsjsjsjsj`
- Auto-creates Pro dev profile

**Routing:**
- Success: Handled by `_layout.tsx` routing logic
- Checks onboarding status
- Routes to home or onboarding

---

### 25. `mocks/exerciseInstructions.ts` (Inferred)
**Purpose:** Exercise form and technique database

**Structure (Expected):**
```typescript
{
  id: string;
  name: string;
  category: string;
  primaryMuscles: string[];
  instructions: string[];
  tips: string[];
  commonMistakes: string[];
  variations?: string[];
}
```

**Usage:** Learn Exercises feature, exercise modals

---

## STORAGE ARCHITECTURE

### AsyncStorage Keys Pattern
All user data is namespaced by user ID:

```
@fitness_user_profile_{userId}     - User profile data
@fitness_daily_logs_{userId}        - Nutrition tracking
@fitness_progress_{userId}          - Weight progress
@fitness_weekly_schedule_{userId}   - Workout schedule
@fitness_onboarding_completed_{userId} - Onboarding flag
@fitness_daily_tracker_{userId}     - Daily activity
@fitness_workout_logs_{userId}      - Workout history
@fitness_onboarding_completion_{userId} - Onboarding metadata
```

### Global Keys
```
@fitness_auth                       - Current user session
@fitness_auth_token                 - Session token
@fitness_accounts                   - All registered accounts
@fitness_guest_sessions             - Guest profiles
@fitness_referral_state             - Referral flow state
@fitness_username_reservations      - Username claims
@fitness_storage_version            - Data migration version
@fitness_reset_v1_completed         - Reset flag
```

---

## ROUTING LOGIC

### Authentication Flow
1. **App Launch** → Check `@fitness_auth_token`
2. **Valid Token** → Load user → Check onboarding
3. **No Onboarding** → `/welcome-intro`
4. **Complete Onboarding** → `/(tabs)` (Home)
5. **Invalid/No Token** → `/welcome` (Login)

### Onboarding Flow
1. **Signup** → Create account
2. **Auth Token** → Set `@fitness_referral_state` = "pending"
3. **Welcome Intro** → `/welcome-intro`
4. **Referral** → `/referral-program` (optional)
5. **Onboarding** → `/onboarding` (11 steps)
6. **Complete** → `/onboarding-complete`
7. **Home** → `/(tabs)`

### Protected Routes
- All routes require auth except:
  - `/welcome` - Login
  - `/signup` - Registration
  - `/claim-referral` - Referral claim

---

## SIMULATED FEATURES (Production Todos)

### 1. OAuth Integration
**Status:** Simulated  
**Files:** `contexts/AuthContext.tsx`  
**Functions:** `signInWithGoogle()`, `signInWithApple()`  
**Required:** expo-auth-session, OAuth credentials

### 2. Health Sync
**Status:** Simulated  
**Files:** `contexts/HealthSyncContext.tsx`  
**Data:** Steps, heart rate, active calories  
**Required:** expo-health or react-native-health (iOS/Android)

### 3. Barcode Scanner
**Status:** Camera works, database is mock  
**Files:** `mocks/foods.ts`  
**Required:** Food API (Open Food Facts, USDA)

### 4. Push Notifications
**Status:** Toggle only  
**Files:** `contexts/NotificationContext.tsx`  
**Required:** expo-notifications, APNs/FCM setup

### 5. Payment Processing
**Status:** Simulated  
**Files:** `app/subscription-checkout.tsx`  
**Required:** Stripe or In-App Purchases

### 6. Referral Backend
**Status:** Local only  
**Files:** `contexts/UserContext.tsx`  
**Required:** Backend API for tracking

---

## TECHNICAL DEBT & IMPROVEMENTS

### High Priority
1. ✅ App successfully renamed to "Unnamed Fitness Tracking Demo App"
2. ⚠️ Implement real password hashing (bcrypt/argon2)
3. ⚠️ Add error boundaries
4. ⚠️ Implement analytics tracking

### Medium Priority
1. Dark mode support
2. Offline data sync
3. Image optimization
4. Performance monitoring

### Low Priority
1. Haptic feedback
2. Animated transitions
3. Custom fonts
4. Localization

---

## DEPENDENCIES REQUIRING NATIVE BUILD

**Currently Unavailable in Expo Go:**
- Apple Health / Google Fit integration
- In-app purchases (App Store/Play)
- Push notifications (requires certificate)
- Background tasks
- Native authentication (Face ID, Touch ID)

**Solution:** EAS Development Build or custom dev client

---

## SECURITY NOTES

### Current Implementation
- ⚠️ **Simple password hashing** (not production-ready)
- ⚠️ **No HTTPS enforcement** (local storage only)
- ✅ **Token expiration** (30 days)
- ✅ **Session validation**
- ⚠️ **No rate limiting**

### Production Requirements
1. Use bcrypt/argon2 for password hashing
2. Implement JWT with refresh tokens
3. Add rate limiting on auth endpoints
4. Enable 2FA for accounts
5. Encrypt sensitive health data
6. HTTPS-only API communication

---

## NEXT STEPS FOR BUYER

1. **Replace simulated features** (see Developer Notes)
2. **Set up backend API**
3. **Configure OAuth providers**
4. **Integrate payment system**
5. **Add analytics**
6. **Test on real devices**
7. **Submit to app stores**

---

**End of Part 1 Documentation**  
Generated: 2025-10-19  
Files Documented: 25  
Total Project Files: 100+
