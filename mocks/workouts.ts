import { Goal } from '@/types/user';

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  rest: string;
}

export interface WorkoutDay {
  day: string;
  focus: string;
  exercises: Exercise[];
}

export interface WorkoutPlan {
  name: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  goal: Goal;
  daysPerWeek: number;
  workouts: WorkoutDay[];
}

export const WORKOUT_PLANS: WorkoutPlan[] = [
  {
    name: 'Fat Loss Beginner',
    description: 'Full body workouts with cardio focus',
    level: 'beginner',
    goal: 'lose',
    daysPerWeek: 3,
    workouts: [
      {
        day: 'Day 1',
        focus: 'Full Body',
        exercises: [
          { name: 'Bodyweight Squats', sets: 3, reps: '12-15', rest: '60s' },
          { name: 'Push-ups', sets: 3, reps: '8-12', rest: '60s' },
          { name: 'Dumbbell Rows', sets: 3, reps: '10-12', rest: '60s' },
          { name: 'Plank', sets: 3, reps: '30-45s', rest: '45s' },
          { name: 'Jump Rope', sets: 3, reps: '2 min', rest: '60s' },
        ],
      },
      {
        day: 'Day 2',
        focus: 'Cardio & Core',
        exercises: [
          { name: 'Burpees', sets: 3, reps: '10-12', rest: '60s' },
          { name: 'Mountain Climbers', sets: 3, reps: '20-30', rest: '45s' },
          { name: 'Russian Twists', sets: 3, reps: '20-30', rest: '45s' },
          { name: 'High Knees', sets: 3, reps: '1 min', rest: '60s' },
          { name: 'Bicycle Crunches', sets: 3, reps: '20-30', rest: '45s' },
        ],
      },
      {
        day: 'Day 3',
        focus: 'Full Body',
        exercises: [
          { name: 'Lunges', sets: 3, reps: '10-12 each', rest: '60s' },
          { name: 'Dumbbell Press', sets: 3, reps: '10-12', rest: '60s' },
          { name: 'Lat Pulldowns', sets: 3, reps: '10-12', rest: '60s' },
          { name: 'Leg Raises', sets: 3, reps: '12-15', rest: '45s' },
          { name: 'Jumping Jacks', sets: 3, reps: '2 min', rest: '60s' },
        ],
      },
    ],
  },
  {
    name: 'Muscle Gain Beginner',
    description: 'Build strength and size with compound movements',
    level: 'beginner',
    goal: 'gain',
    daysPerWeek: 4,
    workouts: [
      {
        day: 'Day 1',
        focus: 'Upper Body Push',
        exercises: [
          { name: 'Bench Press', sets: 4, reps: '8-10', rest: '90s' },
          { name: 'Overhead Press', sets: 3, reps: '8-10', rest: '90s' },
          { name: 'Incline Dumbbell Press', sets: 3, reps: '10-12', rest: '75s' },
          { name: 'Tricep Dips', sets: 3, reps: '8-12', rest: '60s' },
          { name: 'Lateral Raises', sets: 3, reps: '12-15', rest: '60s' },
        ],
      },
      {
        day: 'Day 2',
        focus: 'Lower Body',
        exercises: [
          { name: 'Squats', sets: 4, reps: '8-10', rest: '2 min' },
          { name: 'Romanian Deadlifts', sets: 3, reps: '10-12', rest: '90s' },
          { name: 'Leg Press', sets: 3, reps: '12-15', rest: '90s' },
          { name: 'Leg Curls', sets: 3, reps: '12-15', rest: '60s' },
          { name: 'Calf Raises', sets: 4, reps: '15-20', rest: '60s' },
        ],
      },
      {
        day: 'Day 3',
        focus: 'Upper Body Pull',
        exercises: [
          { name: 'Deadlifts', sets: 4, reps: '6-8', rest: '2 min' },
          { name: 'Pull-ups', sets: 3, reps: '6-10', rest: '90s' },
          { name: 'Barbell Rows', sets: 3, reps: '8-10', rest: '90s' },
          { name: 'Face Pulls', sets: 3, reps: '12-15', rest: '60s' },
          { name: 'Bicep Curls', sets: 3, reps: '10-12', rest: '60s' },
        ],
      },
      {
        day: 'Day 4',
        focus: 'Full Body',
        exercises: [
          { name: 'Front Squats', sets: 3, reps: '10-12', rest: '90s' },
          { name: 'Dumbbell Bench Press', sets: 3, reps: '10-12', rest: '75s' },
          { name: 'Cable Rows', sets: 3, reps: '12-15', rest: '75s' },
          { name: 'Dumbbell Shoulder Press', sets: 3, reps: '10-12', rest: '75s' },
          { name: 'Plank', sets: 3, reps: '45-60s', rest: '60s' },
        ],
      },
    ],
  },
  {
    name: 'Maintenance Intermediate',
    description: 'Balanced routine for overall fitness',
    level: 'intermediate',
    goal: 'maintain',
    daysPerWeek: 4,
    workouts: [
      {
        day: 'Day 1',
        focus: 'Upper Body',
        exercises: [
          { name: 'Bench Press', sets: 3, reps: '10-12', rest: '75s' },
          { name: 'Dumbbell Rows', sets: 3, reps: '10-12', rest: '75s' },
          { name: 'Overhead Press', sets: 3, reps: '10-12', rest: '75s' },
          { name: 'Pull-ups', sets: 3, reps: '8-10', rest: '75s' },
          { name: 'Dips', sets: 3, reps: '10-12', rest: '60s' },
        ],
      },
      {
        day: 'Day 2',
        focus: 'Lower Body',
        exercises: [
          { name: 'Squats', sets: 4, reps: '10-12', rest: '90s' },
          { name: 'Romanian Deadlifts', sets: 3, reps: '10-12', rest: '90s' },
          { name: 'Lunges', sets: 3, reps: '12 each', rest: '75s' },
          { name: 'Leg Curls', sets: 3, reps: '12-15', rest: '60s' },
          { name: 'Calf Raises', sets: 3, reps: '15-20', rest: '60s' },
        ],
      },
      {
        day: 'Day 3',
        focus: 'Cardio & Core',
        exercises: [
          { name: 'Running/Cycling', sets: 1, reps: '20-30 min', rest: '-' },
          { name: 'Plank Variations', sets: 3, reps: '45-60s', rest: '45s' },
          { name: 'Russian Twists', sets: 3, reps: '20-30', rest: '45s' },
          { name: 'Leg Raises', sets: 3, reps: '15-20', rest: '45s' },
          { name: 'Mountain Climbers', sets: 3, reps: '30-40', rest: '45s' },
        ],
      },
      {
        day: 'Day 4',
        focus: 'Full Body',
        exercises: [
          { name: 'Deadlifts', sets: 3, reps: '8-10', rest: '2 min' },
          { name: 'Incline Press', sets: 3, reps: '10-12', rest: '75s' },
          { name: 'Lat Pulldowns', sets: 3, reps: '12-15', rest: '75s' },
          { name: 'Goblet Squats', sets: 3, reps: '12-15', rest: '75s' },
          { name: 'Farmer Walks', sets: 3, reps: '30-45s', rest: '60s' },
        ],
      },
    ],
  },
];
