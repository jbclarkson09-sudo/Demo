import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert, Switch } from 'react-native';
import { Stack } from 'expo-router';
import { Pill, Plus, X, Trash2, CheckCircle2, Circle } from 'lucide-react-native';
import { useSupplements } from '@/contexts/SupplementContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import LockedFeature from '@/components/LockedFeature';
import ProBadge from '@/components/ProBadge';
import { Supplement } from '@/types/supplement';

export default function SupplementsScreen() {
  const { supplements, stats, addSupplement, deleteSupplement, logSupplement, getTodaySchedule } = useSupplements();
  const { isPro } = useSubscription();
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [unit, setUnit] = useState('mg');
  const [timing, setTiming] = useState<Supplement['timing']>('morning');
  const [notes, setNotes] = useState('');

  const todaySchedule = getTodaySchedule();

  const handleAddSupplement = async () => {
    if (!name || !dosage) {
      Alert.alert('Missing Information', 'Please fill in name and dosage');
      return;
    }

    await addSupplement({
      name,
      dosage,
      unit,
      timing,
      frequency: 'daily',
      notes: notes || undefined,
    });

    setName('');
    setDosage('');
    setUnit('mg');
    setTiming('morning');
    setNotes('');
    setAddModalVisible(false);
  };

  const handleToggleSupplement = async (supplementId: string, currentStatus: boolean) => {
    await logSupplement(supplementId, !currentStatus);
  };

  const handleDeleteSupplement = (supplementId: string) => {
    Alert.alert(
      'Delete Supplement',
      'Are you sure you want to delete this supplement?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteSupplement(supplementId),
        },
      ]
    );
  };

  if (!isPro) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Supplements', headerShown: true }} />
        <View style={styles.lockedContainer}>
          <LockedFeature
            title="Supplement Tracker"
            description="Track your supplement intake with reminders and compliance analytics. Log daily supplements, build consistency streaks, and optimize your nutrition strategy with detailed tracking."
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
          title: 'Supplements',
          headerShown: true,
          headerRight: () => (
            <View style={{ marginRight: 8 }}>
              <ProBadge size="small" variant="minimal" />
            </View>
          ),
        }} 
      />

      <ScrollView style={styles.content}>
        <LinearGradient
          colors={['#8B5CF6', '#7C3AED']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.statsCard}
        >
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.totalSupplements}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.todayCompliance}%</Text>
              <Text style={styles.statLabel}>Today</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.streak} 🔥</Text>
              <Text style={styles.statLabel}>Streak</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today&apos;s Schedule</Text>
            <TouchableOpacity style={styles.addButton} onPress={() => setAddModalVisible(true)}>
              <Plus size={20} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>

          {todaySchedule.length === 0 && (
            <View style={styles.emptyState}>
              <Pill size={48} color="#D1D5DB" />
              <Text style={styles.emptyStateTitle}>No Supplements Yet</Text>
              <Text style={styles.emptyStateText}>
                Add supplements to track your daily intake and build consistency!
              </Text>
            </View>
          )}

          {todaySchedule.map(({ supplement, completed }) => (
            <View key={supplement.id} style={styles.supplementCard}>
              <View style={styles.supplementHeader}>
                <TouchableOpacity
                  style={styles.checkButton}
                  onPress={() => handleToggleSupplement(supplement.id, completed)}
                >
                  {completed ? (
                    <CheckCircle2 size={28} color="#10B981" />
                  ) : (
                    <Circle size={28} color="#D1D5DB" />
                  )}
                </TouchableOpacity>
                <View style={styles.supplementInfo}>
                  <Text style={[styles.supplementName, completed && styles.supplementNameCompleted]}>
                    {supplement.name}
                  </Text>
                  <Text style={styles.supplementDosage}>
                    {supplement.dosage} {supplement.unit} • {supplement.timing.replace('-', ' ')}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleDeleteSupplement(supplement.id)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Trash2 size={20} color="#EF4444" />
                </TouchableOpacity>
              </View>
              {supplement.notes && (
                <Text style={styles.supplementNotes}>{supplement.notes}</Text>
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
              <Text style={styles.modalTitle}>Add Supplement</Text>
              <TouchableOpacity onPress={() => setAddModalVisible(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Supplement Name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="e.g. Creatine"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={styles.inputRow}>
              <View style={[styles.inputGroup, styles.inputGroupHalf]}>
                <Text style={styles.inputLabel}>Dosage</Text>
                <TextInput
                  style={styles.input}
                  value={dosage}
                  onChangeText={setDosage}
                  placeholder="5"
                  keyboardType="decimal-pad"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View style={[styles.inputGroup, styles.inputGroupHalf]}>
                <Text style={styles.inputLabel}>Unit</Text>
                <TextInput
                  style={styles.input}
                  value={unit}
                  onChangeText={setUnit}
                  placeholder="mg"
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Timing</Text>
              <View style={styles.timingOptions}>
                {(['morning', 'pre-workout', 'post-workout', 'evening', 'with-meal', 'anytime'] as const).map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.timingOption, timing === t && styles.timingOptionActive]}
                    onPress={() => setTiming(t)}
                  >
                    <Text style={[styles.timingOptionText, timing === t && styles.timingOptionTextActive]}>
                      {t.replace('-', ' ')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Notes (optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Additional info..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={2}
              />
            </View>

            <TouchableOpacity
              style={[styles.submitButton, (!name || !dosage) && styles.submitButtonDisabled]}
              onPress={handleAddSupplement}
              disabled={!name || !dosage}
            >
              <LinearGradient
                colors={['#8B5CF6', '#7C3AED']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.submitButtonGradient}
              >
                <Pill size={20} color="#FFFFFF" />
                <Text style={styles.submitButtonText}>Add Supplement</Text>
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
    fontSize: 28,
    fontWeight: '800' as const,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600' as const,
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
  supplementCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  supplementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkButton: {
    padding: 4,
  },
  supplementInfo: {
    flex: 1,
  },
  supplementName: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 4,
  },
  supplementNameCompleted: {
    color: '#10B981',
    textDecorationLine: 'line-through' as const,
  },
  supplementDosage: {
    fontSize: 13,
    color: '#6B7280',
  },
  supplementNotes: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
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
    height: 70,
    textAlignVertical: 'top',
  },
  timingOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timingOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  timingOptionActive: {
    backgroundColor: '#EDE9FE',
    borderColor: '#8B5CF6',
  },
  timingOptionText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#6B7280',
    textTransform: 'capitalize' as const,
  },
  timingOptionTextActive: {
    color: '#8B5CF6',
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
