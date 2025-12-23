export interface PersonalRecord {
  id: string;
  exerciseName: string;
  weight: number;
  reps: number;
  unit: 'kg' | 'lb';
  date: string;
  notes?: string;
  videoUrl?: string;
}

export interface PREntry {
  exerciseName: string;
  currentPR: PersonalRecord;
  history: PersonalRecord[];
}

export interface PRStats {
  totalPRs: number;
  thisMonthPRs: number;
  bestLift: PersonalRecord | null;
  recentPRs: PersonalRecord[];
}
