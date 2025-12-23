import { UnitPreference } from './user';

export interface WeightEntry {
  id: string;
  weight: number;
  timestamp: string;
  note?: string;
  isStartingWeight?: boolean;
  isAdjusted?: boolean;
  unit?: UnitPreference;
}

export interface WeightGoal {
  targetWeight: number;
  startWeight: number;
  currentWeight: number;
  goalType: 'lose' | 'gain' | 'maintain' | 'recomposition';
}
