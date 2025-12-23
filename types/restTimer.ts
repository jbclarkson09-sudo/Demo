export interface RestTimerPreset {
  id: string;
  name: string;
  duration: number;
  color: string;
  icon?: string;
}

export interface RestTimerHistory {
  id: string;
  exerciseName: string;
  restTime: number;
  date: string;
  completedSets: number;
}

export interface AdaptiveRestRecommendation {
  recommendedRest: number;
  reason: string;
  intensity: 'low' | 'medium' | 'high';
}
