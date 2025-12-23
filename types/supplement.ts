export interface Supplement {
  id: string;
  name: string;
  dosage: string;
  unit: string;
  timing: 'morning' | 'pre-workout' | 'post-workout' | 'evening' | 'with-meal' | 'anytime';
  frequency: 'daily' | 'workout-days' | 'as-needed';
  notes?: string;
}

export interface SupplementLog {
  id: string;
  supplementId: string;
  date: string;
  time: string;
  taken: boolean;
  notes?: string;
}

export interface SupplementStats {
  totalSupplements: number;
  todayCompliance: number;
  weeklyCompliance: number;
  streak: number;
}
