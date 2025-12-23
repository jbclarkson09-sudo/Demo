import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';
import { WorkoutDay, Exercise } from '@/types/user';

const WORKOUT_SESSIONS_KEY_PREFIX = '@fitness_workout_sessions_';

export interface SetLog {
  sets: number;
  reps: number;
  weight: number;
  notes?: string;
}

export interface ExerciseLog {
  exerciseId: string;
  exerciseName: string;
  sets: SetLog[];
  completed: boolean;
}

export interface WorkoutSession {
  id: string;
  userId: string;
  planId?: string;
  date: string;
  startedAt: string;
  completedAt?: string;
  exercises: ExerciseLog[];
  completed: boolean;
  workoutName: string;
}

export const [WorkoutLogProvider, useWorkoutLog] = createContextHook(() => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const getStorageKey = useCallback((): string => {
    if (!user) return `${WORKOUT_SESSIONS_KEY_PREFIX}guest`;
    return `${WORKOUT_SESSIONS_KEY_PREFIX}${user.id}`;
  }, [user]);

  const loadSessions = useCallback(async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      const storageKey = getStorageKey();
      const data = await AsyncStorage.getItem(storageKey);
      
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          setSessions(parsed);
        }
      }
    } catch (error) {
      console.error('Error loading workout sessions:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, getStorageKey]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const saveSessions = useCallback(async (updatedSessions: WorkoutSession[]) => {
    if (!user) return;
    
    try {
      const storageKey = getStorageKey();
      await AsyncStorage.setItem(storageKey, JSON.stringify(updatedSessions));
      setSessions(updatedSessions);
    } catch (error) {
      console.error('Error saving workout sessions:', error);
    }
  }, [user, getStorageKey]);

  const startWorkout = useCallback((workoutName: string, workout?: WorkoutDay): WorkoutSession => {
    const session: WorkoutSession = {
      id: `session_${Date.now()}`,
      userId: user?.id || 'guest',
      date: new Date().toISOString().split('T')[0],
      startedAt: new Date().toISOString(),
      exercises: [],
      completed: false,
      workoutName,
    };

    setActiveSession(session);
    return session;
  }, [user]);

  const logSet = useCallback((exerciseId: string, exerciseName: string, set: SetLog) => {
    if (!activeSession) return;

    const exerciseIndex = activeSession.exercises.findIndex(e => e.exerciseId === exerciseId);
    
    let updatedExercises = [...activeSession.exercises];
    
    if (exerciseIndex >= 0) {
      updatedExercises[exerciseIndex].sets.push(set);
    } else {
      updatedExercises.push({
        exerciseId,
        exerciseName,
        sets: [set],
        completed: false,
      });
    }

    setActiveSession({
      ...activeSession,
      exercises: updatedExercises,
    });
  }, [activeSession]);

  const markExerciseComplete = useCallback((exerciseId: string) => {
    if (!activeSession) return;

    const updatedExercises = activeSession.exercises.map(ex =>
      ex.exerciseId === exerciseId ? { ...ex, completed: true } : ex
    );

    setActiveSession({
      ...activeSession,
      exercises: updatedExercises,
    });
  }, [activeSession]);

  const completeWorkout = useCallback(async () => {
    if (!activeSession) return null;

    const completedSession: WorkoutSession = {
      ...activeSession,
      completedAt: new Date().toISOString(),
      completed: true,
    };

    const updatedSessions = [...sessions, completedSession];
    await saveSessions(updatedSessions);
    
    setActiveSession(null);
    
    console.log('✅ Workout completed:', completedSession.id);
    return completedSession;
  }, [activeSession, sessions, saveSessions]);

  const cancelWorkout = useCallback(() => {
    setActiveSession(null);
  }, []);

  const recentSessions = useMemo(() => {
    return sessions
      .filter(s => s.completed)
      .sort((a, b) => new Date(b.completedAt || b.startedAt).getTime() - new Date(a.completedAt || a.startedAt).getTime())
      .slice(0, 10);
  }, [sessions]);

  const totalVolume = useMemo(() => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    return sessions
      .filter(s => s.completed && new Date(s.date) >= oneWeekAgo)
      .reduce((total, session) => {
        return total + session.exercises.reduce((exTotal, exercise) => {
          return exTotal + exercise.sets.reduce((setTotal, set) => {
            return setTotal + (set.weight * set.reps * set.sets);
          }, 0);
        }, 0);
      }, 0);
  }, [sessions]);

  return useMemo(() => ({
    sessions,
    activeSession,
    recentSessions,
    totalVolume,
    isLoading,
    startWorkout,
    logSet,
    markExerciseComplete,
    completeWorkout,
    cancelWorkout,
    loadSessions,
  }), [
    sessions,
    activeSession,
    recentSessions,
    totalVolume,
    isLoading,
    startWorkout,
    logSet,
    markExerciseComplete,
    completeWorkout,
    cancelWorkout,
    loadSessions,
  ]);
});
