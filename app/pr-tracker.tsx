import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { Stack } from 'expo-router';
import { Award, Plus, TrendingUp, X, Trash2, Calendar } from 'lucide-react-native';
import { usePRTracker } from '@/contexts/PRTrackerContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { useUser } from '@/contexts/UserContext';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import LockedFeature from '@/components/LockedFeature';
import ProBadge from '@/components/ProBadge';

export default function PRTrackerScreen() {
  const { profile } = useUser();
  const { prRecords, prStats, addPR, deletePR } = usePRTracker();
  const { isPro, features } = useSubscription();
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [exerciseName, setExerciseName] = useState('');
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const [notes, setNotes] = useState('');

  const handleAddPR = async () => {
    if (!exerciseName || !weight || !reps) {
      Alert.alert('Missing Information', 'Please fill in exercise name, weight, and reps');
      return;
    }

    await addPR({
      exerciseName,
      weight: parseFloat(weight),
      reps: parseInt(reps, 10),
      unit: profile?.unitPreference === 'metric' ? 'kg' : 'lb',
      notes: notes || undefined,
    });

    setExerciseName('');
    setWeight('');
    setReps('');
    setNotes('');
    setAddModalVisible(false);
    Alert.alert('Success', '🎉 New PR recorded!');
  };

  const handleDeletePR = (exerciseName: string, prId: string) => {
    Alert.alert(
      'Delete PR',
      'Are you sure you want to delete this record?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deletePR(exerciseName, prId),
        },
      ]
    );
  };

  if (!features.tracking.prTracker && !isPro) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'PR Tracker', headerShown: true }} />
        <View style={styles.lockedContainer}>
          <LockedFeature
            title="Personal Records Tracker"
            description="Track your best lifts and monitor your strength progress over time. See your PRs for every exercise, view your history, and celebrate your achievements."
            variant="card"
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'PR Tracker',
          headerShown: true,
          headerRight: () => isPro && (
            <View style={{ marginRight: 8 }}>
              <ProBadge size="small" variant="minimal" />
            </View>
          ),
        }} 
      />
      
      <ScrollView style={styles.content}>
        <LinearGradient
          colors={['#F59E0B', '#D97706']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.statsCard}
        >
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{prStats.totalPRs}</Text>
              <Text style={styles.statLabel}>Total PRs</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{prStats.thisMonthPRs}</Text>
              <Text style={styles.statLabel}>This Month</Text>
            </View>
          </View>
          {prStats.bestLift && (
            <View style={styles.bestLiftSection}>
              <Text style={styles.bestLiftLabel}>🏆 Best Lift</Text>
              <Text style={styles.bestLiftValue}>
                {prStats.bestLift.exerciseName}: {prStats.bestLift.weight} {prStats.bestLift.unit} × {prStats.bestLift.reps}
              </Text>
            </View>
          )}
        </LinearGradient>

        {!isPro && (
          <View style={styles.upgradeHint}>
            <Text style={styles.upgradeHintText}>
              💡 Free users can view last 30 days. Upgrade to Pro for unlimited history!
            </Text>
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Personal Records</Text>
            <TouchableOpacity style={styles.addButton} onPress={() => setAddModalVisible(true)}>
              <Plus size={20} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Add PR</Text>
            </TouchableOpacity>
          </View>

          {prRecords.length === 0 && (
            <View style={styles.emptyState}>
              <Award size={48} color="#D1D5DB" />
              <Text style={styles.emptyStateTitle}>No PRs Yet</Text>
              <Text style={styles.emptyStateText}>
                Start tracking your personal records to see your strength progress!
              </Text>
            </View>
          )}

          {prRecords.map((entry) => (
            <View key={entry.exerciseName} style={styles.prCard}>
              <View style={styles.prHeader}>
                <View style={styles.prIcon}>
                  <TrendingUp size={24} color="#F59E0B" />
                </View>
                <View style={styles.prInfo}>
                  <Text style={styles.prExercise}>{entry.exerciseName}</Text>
                  <Text style={styles.prCurrent}>
                    Current PR: {entry.currentPR.weight} {entry.currentPR.unit} × {entry.currentPR.reps} reps
                  </Text>
                </View>
              </View>

              {entry.history.length > 1 && (
                <View style={styles.prHistory}>
                  <Text style={styles.prHistoryTitle}>History ({entry.history.length} records)</Text>
                  {entry.history.slice(0, 3).map((pr) => (
                    <View key={pr.id} style={styles.prHistoryItem}>
                      <View style={styles.prHistoryLeft}>
                        <Calendar size={14} color="#9CA3AF" />
                        <Text style={styles.prHistoryDate}>
                          {new Date(pr.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </Text>
                      </View>
                      <View style={styles.prHistoryRight}>
                        <Text style={styles.prHistoryValue}>
                          {pr.weight} {pr.unit} × {pr.reps}
                        </Text>
                        <TouchableOpacity
                          onPress={() => handleDeletePR(entry.exerciseName, pr.id)}
                          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                          <Trash2 size={16} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                  {entry.history.length > 3 && (
                    <Text style={styles.prHistoryMore}>
                      + {entry.history.length - 3} more records
                    </Text>
                  )}
                </View>
              )}
            </View>
          ))}
        </View>
      </ScrollView>

      <Modal
        visible={addModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New PR</Text>
              <TouchableOpacity onPress={() => setAddModalVisible(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Exercise Name</Text>
              <TextInput
                style={styles.input}
                value={exerciseName}
                onChangeText={setExerciseName}
                placeholder="e.g. Bench Press"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={styles.inputRow}>
              <View style={[styles.inputGroup, styles.inputGroupHalf]}>
                <Text style={styles.inputLabel}>Weight ({profile?.unitPreference === 'metric' ? 'kg' : 'lb'})</Text>
                <TextInput
                  style={styles.input}
                  value={weight}
                  onChangeText={setWeight}
                  placeholder="0"
                  keyboardType="decimal-pad"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View style={[styles.inputGroup, styles.inputGroupHalf]}>
                <Text style={styles.inputLabel}>Reps</Text>
                <TextInput
                  style={styles.input}
                  value={reps}
                  onChangeText={setReps}
                  placeholder="0"
                  keyboardType="number-pad"
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Notes (optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                placeholder="How did it feel?"
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={3}
              />
            </View>

            <TouchableOpacity
              style={[styles.submitButton, (!exerciseName || !weight || !reps) && styles.submitButtonDisabled]}
              onPress={handleAddPR}
              disabled={!exerciseName || !weight || !reps}
            >
              <LinearGradient
                colors={['#F59E0B', '#D97706']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.submitButtonGradient}
              >
                <Award size={20} color="#FFFFFF" />
                <Text style={styles.submitButtonText}>Record PR</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  lockedContainer: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  statsCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  statValue: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600' as const,
  },
  bestLiftSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 12,
    padding: 12,
  },
  bestLiftLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 4,
  },
  bestLiftValue: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  upgradeHint: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  upgradeHintText: {
    fontSize: 14,
    color: '#92400E',
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  prCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  prHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  prIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prInfo: {
    flex: 1,
  },
  prExercise: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 4,
  },
  prCurrent: {
    fontSize: 14,
    color: '#F59E0B',
    fontWeight: '600' as const,
  },
  prHistory: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  prHistoryTitle: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#6B7280',
    marginBottom: 8,
  },
  prHistoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  prHistoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  prHistoryDate: {
    fontSize: 13,
    color: '#6B7280',
  },
  prHistoryRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  prHistoryValue: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
  },
  prHistoryMore: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#111827',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputGroupHalf: {
    flex: 1,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    color: '#111827',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
});
