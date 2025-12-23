import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { X, Info } from 'lucide-react-native';
import { ExerciseInstruction } from '@/mocks/exerciseInstructions';

interface ExerciseLearnModalProps {
  visible: boolean;
  exercise: ExerciseInstruction | null;
  onClose: () => void;
}

export default function ExerciseLearnModal({ visible, exercise, onClose }: ExerciseLearnModalProps) {
  if (!exercise) return null;

  const difficultyColor = {
    Beginner: '#10B981',
    Intermediate: '#F59E0B',
    Advanced: '#EF4444',
  }[exercise.difficulty];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={[styles.difficultyBadge, { backgroundColor: difficultyColor + '20' }]}>
                <Text style={[styles.difficultyText, { color: difficultyColor }]}>
                  {exercise.difficulty}
                </Text>
              </View>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{exercise.category}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView 
            style={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.exerciseName}>{exercise.name}</Text>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Primary Muscles</Text>
              <View style={styles.tagContainer}>
                {exercise.muscles.map((muscle, idx) => (
                  <View key={idx} style={styles.muscleTag}>
                    <Text style={styles.muscleTagText}>{muscle}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Equipment Needed</Text>
              <View style={styles.tagContainer}>
                {exercise.equipment.map((equip, idx) => (
                  <View key={idx} style={styles.equipmentTag}>
                    <Text style={styles.equipmentTagText}>{equip}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Form Guide</Text>
              {exercise.formSteps.map((step, idx) => (
                <View key={idx} style={styles.stepRow}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{idx + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>

            <View style={styles.section}>
              <View style={styles.mistakesHeader}>
                <Info size={20} color="#EF4444" />
                <Text style={styles.mistakesTitle}>Common Mistakes</Text>
              </View>
              {exercise.commonMistakes.map((mistake, idx) => (
                <View key={idx} style={styles.mistakeRow}>
                  <Text style={styles.bulletPoint}>•</Text>
                  <Text style={styles.mistakeText}>{mistake}</Text>
                </View>
              ))}
            </View>

            <View style={styles.disclaimerSection}>
              <Text style={styles.disclaimerTitle}>⚠️ Important Note</Text>
              <Text style={styles.disclaimerText}>
                Form and results vary by individual. Follow at your own discretion. Always consult a healthcare professional before starting any new exercise program.
              </Text>
            </View>

            <View style={styles.bottomPadding} />
          </ScrollView>

          <TouchableOpacity style={styles.gotItButton} onPress={onClose}>
            <Text style={styles.gotItButtonText}>Got It</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingTop: 20,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    gap: 8,
  },
  difficultyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '700' as const,
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  closeButton: {
    padding: 4,
  },
  scrollContent: {
    paddingHorizontal: 24,
  },
  exerciseName: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  muscleTag: {
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  muscleTagText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#8B5CF6',
  },
  equipmentTag: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  equipmentTagText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#3B82F6',
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 12,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    lineHeight: 22,
  },
  mistakesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  mistakesTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#EF4444',
  },
  mistakeRow: {
    flexDirection: 'row',
    marginBottom: 8,
    gap: 8,
    paddingLeft: 4,
  },
  bulletPoint: {
    fontSize: 16,
    color: '#EF4444',
    fontWeight: '700' as const,
  },
  mistakeText: {
    flex: 1,
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 22,
  },
  bottomPadding: {
    height: 20,
  },
  disclaimerSection: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  disclaimerTitle: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: '#92400E',
    marginBottom: 8,
  },
  disclaimerText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#78350F',
  },
  gotItButton: {
    marginHorizontal: 24,
    marginTop: 12,
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  gotItButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
});
