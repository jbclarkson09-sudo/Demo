import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, Stack } from 'expo-router';
import { ArrowLeft, Plus, TrendingDown, TrendingUp, Minus, Edit3, Trash2, Info } from 'lucide-react-native';
import { useWeightTracker } from '@/contexts/WeightTrackerContext';
import { useUser } from '@/contexts/UserContext';
import { useState } from 'react';
import WeightChart from '@/components/WeightChart';

export default function WeightTrackerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile } = useUser();
  const {
    weightHistory,
    startingWeight,
    weightGoal,
    progressPercentage,
    isGoalReached,
    hasAchievedGoal,
    addWeightEntry,
    updateStartingWeight,
    deleteWeightEntry,
    loadWeightData,
  } = useWeightTracker();

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editStartingWeightModalVisible, setEditStartingWeightModalVisible] = useState(false);
  const [infoModalVisible, setInfoModalVisible] = useState(false);
  const [newWeight, setNewWeight] = useState('');
  const [newNote, setNewNote] = useState('');
  const [newStartingWeight, setNewStartingWeight] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const handleAddWeight = async () => {
    const weight = parseFloat(newWeight);
    if (isNaN(weight) || weight <= 0) {
      Alert.alert('Invalid Weight', 'Please enter a valid weight.');
      return;
    }

    await addWeightEntry(weight, newNote || undefined);
    setNewWeight('');
    setNewNote('');
    setAddModalVisible(false);
    Alert.alert('Success', 'Weight entry added successfully!');
  };

  const handleUpdateStartingWeight = async () => {
    const weight = parseFloat(newStartingWeight);
    if (isNaN(weight) || weight <= 0) {
      Alert.alert('Invalid Weight', 'Please enter a valid weight.');
      return;
    }

    await updateStartingWeight(weight);
    setNewStartingWeight('');
    setEditStartingWeightModalVisible(false);
    Alert.alert('Success', 'Starting weight updated successfully!');
  };

  const handleDeleteEntry = (entryId: string) => {
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this weight entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteWeightEntry(entryId);
            Alert.alert('Deleted', 'Weight entry deleted successfully.');
          },
        },
      ]
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadWeightData();
    setRefreshing(false);
  };

  const getProgressColor = () => {
    if (!weightGoal) return '#8B5CF6';
    if (weightGoal.goalType === 'lose') return '#10B981';
    if (weightGoal.goalType === 'gain') return '#F59E0B';
    return '#8B5CF6';
  };

  const getGoalTypeDisplay = () => {
    if (!weightGoal) return 'Maintain';
    switch (weightGoal.goalType) {
      case 'lose':
        return 'Weight Loss';
      case 'gain':
        return 'Muscle Gain';
      case 'maintain':
        return 'Maintenance';
      case 'recomposition':
        return 'Recomposition';
      default:
        return 'Fitness';
    }
  };

  const sortedHistory = [...weightHistory].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <LinearGradient
        colors={['#10B981', '#059669']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 12 }]}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Weight Tracker</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => {
              setNewWeight(profile?.weight?.toString() || '');
              setAddModalVisible(true);
            }}
          >
            <Plus size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" colors={['#10B981']} />
        }
      >
        {isGoalReached && !hasAchievedGoal && (
          <View style={styles.celebrationBanner}>
            <Text style={styles.celebrationEmoji}>🎉</Text>
            <View style={styles.celebrationText}>
              <Text style={styles.celebrationTitle}>Congratulations!</Text>
              <Text style={styles.celebrationSubtitle}>
                You&apos;ve reached your goal weight! Glory to God for your perseverance!
              </Text>
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Starting Weight</Text>
              <Text style={styles.statValue}>
                {startingWeight ? `${startingWeight.toFixed(1)}` : '—'}{' '}
                <Text style={styles.statUnit}>{profile?.unitPreference === 'metric' ? 'kg' : 'lb'}</Text>
              </Text>
              <TouchableOpacity
                style={styles.editStatButton}
                onPress={() => {
                  setNewStartingWeight(startingWeight?.toString() || '');
                  setEditStartingWeightModalVisible(true);
                }}
              >
                <Edit3 size={14} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Current Weight</Text>
              <Text style={[styles.statValue, { color: '#10B981' }]}>
                {profile?.weight ? `${profile.weight.toFixed(1)}` : '—'}{' '}
                <Text style={styles.statUnit}>{profile?.unitPreference === 'metric' ? 'kg' : 'lb'}</Text>
              </Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Target Weight</Text>
              <Text style={[styles.statValue, { color: '#F59E0B' }]}>
                {weightGoal?.targetWeight ? `${weightGoal.targetWeight.toFixed(1)}` : '—'}{' '}
                <Text style={styles.statUnit}>{profile?.unitPreference === 'metric' ? 'kg' : 'lb'}</Text>
              </Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Goal Type</Text>
              <View style={styles.goalTypeContainer}>
                {weightGoal?.goalType === 'lose' && <TrendingDown size={18} color="#10B981" />}
                {weightGoal?.goalType === 'gain' && <TrendingUp size={18} color="#F59E0B" />}
                {weightGoal?.goalType === 'maintain' && <Minus size={18} color="#8B5CF6" />}
                <Text style={[styles.statValue, { fontSize: 14, marginLeft: 4 }]}>{getGoalTypeDisplay()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Goal Progress</Text>
              <Text style={[styles.progressPercentage, { color: getProgressColor() }]}>
                {progressPercentage}%
              </Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progressPercentage}%`, backgroundColor: getProgressColor() }]} />
            </View>
            <Text style={styles.progressHint}>
              {isGoalReached
                ? '🎉 Goal reached!'
                : weightGoal && profile?.weight
                ? `${Math.abs(profile.weight - weightGoal.targetWeight).toFixed(1)} ${
                    profile?.unitPreference === 'metric' ? 'kg' : 'lb'
                  } to go`
                : 'Set a target weight in your profile'}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <WeightChart
            weightHistory={weightHistory}
            weightGoal={weightGoal}
            unitPreference={profile?.unitPreference || 'metric'}
            onInfoPress={() => setInfoModalVisible(true)}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>History</Text>
          {sortedHistory.length === 0 ? (
            <View style={styles.emptyHistory}>
              <Text style={styles.emptyText}>No weight entries yet</Text>
              <Text style={styles.emptySubtext}>Tap the + button to add your first entry</Text>
            </View>
          ) : (
            sortedHistory.map((entry) => (
              <View key={entry.id} style={styles.historyCard}>
                <View style={styles.historyLeft}>
                  <Text style={styles.historyWeight}>
                    {entry.weight.toFixed(1)} {profile?.unitPreference === 'metric' ? 'kg' : 'lb'}
                  </Text>
                  <Text style={styles.historyDate}>
                    {new Date(entry.timestamp).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </Text>
                  {entry.note && <Text style={styles.historyNote}>{entry.note}</Text>}
                  {entry.isAdjusted && <Text style={styles.adjustedLabel}>Adjusted</Text>}
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteEntry(entry.id)}
                >
                  <Trash2 size={18} color="#EF4444" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <Modal visible={addModalVisible} animationType="slide" transparent onRequestClose={() => setAddModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Weight Entry</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Weight ({profile?.unitPreference === 'metric' ? 'kg' : 'lb'})
              </Text>
              <TextInput
                style={styles.input}
                value={newWeight}
                onChangeText={setNewWeight}
                keyboardType="decimal-pad"
                placeholder="70.5"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Note (Optional)</Text>
              <TextInput
                style={styles.input}
                value={newNote}
                onChangeText={setNewNote}
                placeholder="e.g., After workout"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setAddModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleAddWeight}>
                <Text style={styles.saveButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={editStartingWeightModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setEditStartingWeightModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Update Starting Weight</Text>
            <Text style={styles.modalSubtitle}>
              This will adjust your starting point for progress tracking. This change will be marked as adjusted.
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Starting Weight ({profile?.unitPreference === 'metric' ? 'kg' : 'lb'})
              </Text>
              <TextInput
                style={styles.input}
                value={newStartingWeight}
                onChangeText={setNewStartingWeight}
                keyboardType="decimal-pad"
                placeholder="70.5"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setEditStartingWeightModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleUpdateStartingWeight}>
                <Text style={styles.saveButtonText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={infoModalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setInfoModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.infoHeader}>
              <Info size={24} color="#10B981" />
              <Text style={styles.modalTitle}>Weight Progress Chart</Text>
            </View>
            <Text style={styles.infoText}>
              This chart tracks your weight journey from your starting weight to your current weight. The color gradient changes based on your goal type:
            </Text>
            <View style={styles.infoItem}>
              <View style={[styles.infoColorDot, { backgroundColor: '#EF4444' }]} />
              <Text style={styles.infoItemText}>
                <Text style={styles.infoBold}>Weight Loss:</Text> Red to green gradient showing progress toward your goal
              </Text>
            </View>
            <View style={styles.infoItem}>
              <View style={[styles.infoColorDot, { backgroundColor: '#10B981' }]} />
              <Text style={styles.infoItemText}>
                <Text style={styles.infoBold}>Muscle Gain:</Text> Green to gold gradient as you work toward your target
              </Text>
            </View>
            <View style={styles.infoItem}>
              <View style={[styles.infoColorDot, { backgroundColor: '#F59E0B' }]} />
              <Text style={styles.infoItemText}>
                <Text style={styles.infoBold}>Maintenance:</Text> Stable yellow showing consistency
              </Text>
            </View>
            <TouchableOpacity style={styles.infoCloseButton} onPress={() => setInfoModalVisible(false)}>
              <Text style={styles.saveButtonText}>Got it</Text>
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
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  celebrationBanner: {
    backgroundColor: '#ECFDF5',
    borderRadius: 16,
    padding: 20,
    margin: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 2,
    borderColor: '#10B981',
  },
  celebrationEmoji: {
    fontSize: 40,
  },
  celebrationText: {
    flex: 1,
  },
  celebrationTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#065F46',
    marginBottom: 4,
  },
  celebrationSubtitle: {
    fontSize: 14,
    color: '#047857',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    position: 'relative',
  },
  statLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#111827',
  },
  statUnit: {
    fontSize: 16,
    fontWeight: '400' as const,
    color: '#6B7280',
  },
  goalTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editStatButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 4,
  },
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
  },
  progressPercentage: {
    fontSize: 18,
    fontWeight: '700' as const,
  },
  progressBar: {
    height: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  progressHint: {
    fontSize: 13,
    color: '#6B7280',
  },
  emptyHistory: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#6B7280',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  historyLeft: {
    flex: 1,
  },
  historyWeight: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 4,
  },
  historyDate: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  historyNote: {
    fontSize: 13,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  adjustedLabel: {
    fontSize: 11,
    color: '#F59E0B',
    fontWeight: '600' as const,
    marginTop: 4,
  },
  deleteButton: {
    padding: 8,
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
  modalTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 16,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
    lineHeight: 20,
  },
  inputGroup: {
    marginBottom: 20,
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
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#10B981',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  infoText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  infoColorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginTop: 2,
  },
  infoItemText: {
    flex: 1,
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  infoBold: {
    fontWeight: '600' as const,
    color: '#111827',
  },
  infoCloseButton: {
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#10B981',
    alignItems: 'center',
    marginTop: 8,
  },
});
