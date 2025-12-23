import { View, Text, StyleSheet, TouchableOpacity, TextInput, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Search, BookOpen, ChevronLeft, HelpCircle } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useState, useMemo, useCallback } from 'react';
import { ExerciseInstruction, EXERCISE_INSTRUCTIONS } from '@/mocks/exerciseInstructions';
import ExerciseLearnModal from '@/components/ExerciseLearnModal';



export default function LearnExercisesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExercise, setSelectedExercise] = useState<ExerciseInstruction | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const allExercises = useMemo(() => {
    return EXERCISE_INSTRUCTIONS;
  }, []);

  const filteredExercises = useMemo(() => {
    let results = allExercises;
    
    if (searchQuery.trim()) {
      const normalizedQuery = searchQuery.toLowerCase().trim();
      results = results.filter(ex => {
        return (
          ex.name.toLowerCase().includes(normalizedQuery) ||
          ex.muscles.some(m => m.toLowerCase().includes(normalizedQuery)) ||
          ex.equipment.some(e => e.toLowerCase().includes(normalizedQuery)) ||
          ex.category.toLowerCase().includes(normalizedQuery)
        );
      });
    }
    
    return results.sort((a, b) => a.name.localeCompare(b.name));
  }, [allExercises, searchQuery]);

  const handleExercisePress = useCallback((exercise: ExerciseInstruction) => {
    setSelectedExercise(exercise);
    setModalVisible(true);
  }, []);



  const renderExerciseCard = ({ item }: { item: ExerciseInstruction }) => {
    const difficultyColor = {
      Beginner: '#10B981',
      Intermediate: '#F59E0B',
      Advanced: '#EF4444',
    }[item.difficulty];

    return (
      <TouchableOpacity
        style={styles.exerciseCard}
        onPress={() => handleExercisePress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.exerciseName}>{item.name}</Text>
          <View style={[styles.difficultyBadge, { backgroundColor: difficultyColor + '20' }]}>
            <Text style={[styles.difficultyText, { color: difficultyColor }]}>
              {item.difficulty}
            </Text>
          </View>
        </View>

        <View style={styles.categoryBadgeContainer}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{item.category}</Text>
          </View>
        </View>

        <View style={styles.muscleContainer}>
          {item.muscles.slice(0, 3).map((muscle, idx) => (
            <View key={idx} style={styles.muscleTag}>
              <Text style={styles.muscleText}>{muscle}</Text>
            </View>
          ))}
          {item.muscles.length > 3 && (
            <Text style={styles.moreText}>+{item.muscles.length - 3}</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#8B5CF6', '#7C3AED']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 20 }]}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <ChevronLeft size={28} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <BookOpen size={28} color="#FFFFFF" />
            <Text style={styles.headerTitle}>Exercise Library</Text>
          </View>
        </View>
        <Text style={styles.headerSubtitle}>Browse all {EXERCISE_INSTRUCTIONS.length} exercises</Text>

        <View style={styles.searchContainer}>
          <View style={styles.searchBox}>
            <Search size={20} color="#9CA3AF" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search exercises..."
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>
      </LinearGradient>

      <FlatList
        data={filteredExercises}
        renderItem={renderExerciseCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <HelpCircle size={48} color="#D1D5DB" style={styles.emptyIcon} />
            <Text style={styles.emptyText}>No exercises match your search</Text>
            <Text style={styles.emptyHint}>Try adjusting your search terms</Text>
          </View>
        }
      />

      <ExerciseLearnModal
        visible={modalVisible}
        exercise={selectedExercise}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingBottom: 20,
    paddingHorizontal: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#DDD6FE',
    marginTop: 8,
  },
  searchContainer: {
    marginTop: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
  },

  listContent: {
    padding: 24,
    gap: 12,
  },
  exerciseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    flex: 1,
    marginRight: 8,
  },
  difficultyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: '700' as const,
  },
  categoryBadgeContainer: {
    marginBottom: 12,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  muscleContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
  },
  muscleTag: {
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  muscleText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#8B5CF6',
  },
  moreText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#9CA3AF',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '600' as const,
    textAlign: 'center' as const,
    marginBottom: 8,
  },
  emptyHint: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center' as const,
    maxWidth: 280,
  },
});
