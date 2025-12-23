import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Calendar, Dumbbell, TrendingUp } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useWorkoutLog } from '@/contexts/WorkoutLogContext';
import { Stack } from 'expo-router';

export default function WorkoutHistoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { recentSessions, totalVolume } = useWorkoutLog();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatDuration = (startedAt: string, completedAt?: string) => {
    if (!completedAt) return 'In Progress';
    const start = new Date(startedAt);
    const end = new Date(completedAt);
    const durationMs = end.getTime() - start.getTime();
    const minutes = Math.floor(durationMs / 60000);
    return `${minutes} min`;
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <LinearGradient
        colors={['#8B5CF6', '#7C3AED']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 20 }]}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Workout History</Text>
          <View style={styles.placeholder} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <TrendingUp size={24} color="#8B5CF6" />
            <Text style={styles.statValue}>{recentSessions.length}</Text>
            <Text style={styles.statLabel}>Workouts Logged</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Dumbbell size={24} color="#8B5CF6" />
            <Text style={styles.statValue}>{Math.round(totalVolume).toLocaleString()}</Text>
            <Text style={styles.statLabel}>Total Volume (7d)</Text>
          </View>
        </View>

        {recentSessions.length === 0 ? (
          <View style={styles.emptyState}>
            <Calendar size={48} color="#D1D5DB" />
            <Text style={styles.emptyStateTitle}>No Workouts Yet</Text>
            <Text style={styles.emptyStateText}>
              Start logging your workouts to see your progress here.
            </Text>
          </View>
        ) : (
          <View style={styles.sessionsList}>
            {recentSessions.map((session) => (
              <View key={session.id} style={styles.sessionCard}>
                <View style={styles.sessionHeader}>
                  <View>
                    <Text style={styles.sessionName}>{session.workoutName}</Text>
                    <Text style={styles.sessionDate}>{formatDate(session.date)}</Text>
                  </View>
                  <View style={styles.sessionMeta}>
                    <Text style={styles.sessionDuration}>
                      {formatDuration(session.startedAt, session.completedAt)}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.exercisesList}>
                  {session.exercises.map((exercise, idx) => (
                    <View key={idx} style={styles.exerciseItem}>
                      <Text style={styles.exerciseName}>{exercise.exerciseName}</Text>
                      <Text style={styles.exerciseDetails}>
                        {exercise.sets.length} sets • {exercise.sets.reduce((sum, s) => sum + s.sets, 0)} reps
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingBottom: 30,
    paddingHorizontal: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 24,
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#111827',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center' as const,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: '#374151',
    marginTop: 16,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center' as const,
    marginTop: 8,
    paddingHorizontal: 40,
    lineHeight: 20,
  },
  sessionsList: {
    gap: 16,
  },
  sessionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  sessionName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#8B5CF6',
    marginBottom: 4,
  },
  sessionDate: {
    fontSize: 13,
    color: '#6B7280',
  },
  sessionMeta: {
    alignItems: 'flex-end',
  },
  sessionDuration: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500' as const,
  },
  exercisesList: {
    gap: 8,
  },
  exerciseItem: {
    paddingVertical: 4,
  },
  exerciseName: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#111827',
    marginBottom: 2,
  },
  exerciseDetails: {
    fontSize: 12,
    color: '#9CA3AF',
  },
});
