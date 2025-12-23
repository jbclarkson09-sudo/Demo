import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { User, Target, Activity, TrendingUp, Scale, Crown, Edit3, ChevronRight, TrendingDown } from 'lucide-react-native';
import { useUser } from '@/contexts/UserContext';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';


export default function ProfileScreen() {
  const { profile, macros, isPro } = useUser();
  const { user, getGuestSessions, switchToGuestSession } = useAuth();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [guestSessions, setGuestSessions] = useState<any[]>([]);
  const [guestSessionsModalVisible, setGuestSessionsModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadGuestSessions = async () => {
    const sessions = await getGuestSessions();
    setGuestSessions(sessions);
  };

  useEffect(() => {
    if (user?.isGuest) {
      loadGuestSessions();
    }
  }, [user]);

  const handleSwitchGuestSession = async (guestId: string) => {
    const result = await switchToGuestSession(guestId);
    if (result.success) {
      setGuestSessionsModalVisible(false);
      Alert.alert('Switched', 'You have switched to a different guest profile.');
    } else {
      Alert.alert('Error', result.error || 'Failed to switch session');
    }
  };

  if (!profile || !macros) return null;

  const getGoalText = (goal: string) => {
    switch (goal) {
      case 'lose': return 'Fat Loss';
      case 'gain': return 'Muscle Gain';
      case 'maintain': return 'Maintenance';
      case 'recomposition': return 'Recomposition';
      case 'athletic': return 'Athletic';
      case 'strength': return 'Strength';
      case 'powerbuilding': return 'Powerbuilding';
      case 'endurance': return 'Endurance';
      case 'bodybuilding': return 'Bodybuilding';
      default: return 'Fitness';
    }
  };
  
  const primaryGoals = profile.goals.filter(g => ['lose', 'maintain', 'gain', 'recomposition'].includes(g));
  const secondaryGoals = profile.goals.filter(g => ['strength', 'endurance', 'powerbuilding', 'bodybuilding'].includes(g));
  const primaryGoalText = primaryGoals.length > 0 ? getGoalText(primaryGoals[0]) : 'Fitness';
  const allGoalsText = profile.goals.map(g => getGoalText(g)).join(' + ');


  const onRefresh = async () => {
    setRefreshing(true);
    if (user?.isGuest) {
      await loadGuestSessions();
    }
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#3B82F6', '#2563EB']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 20 }]}
      >
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <User size={40} color="#FFFFFF" />
          </View>
          <View style={styles.profileInfo}>
            <View style={styles.profileNameRow}>
              <Text style={styles.profileName}>
                {user?.isGuest ? user.guestSessionName : (profile.username || 'Your Profile')}
              </Text>
              {isPro && (
                <View style={styles.proBadge}>
                  <Crown size={14} color="#F59E0B" />
                  <Text style={styles.proText}>PRO</Text>
                </View>
              )}
              {user?.isGuest && (
                <View style={styles.guestBadge}>
                  <Text style={styles.guestText}>GUEST</Text>
                </View>
              )}
            </View>
            <Text style={styles.profileGoal}>{allGoalsText} Journey</Text>
            {user?.isGuest && (
              <TouchableOpacity onPress={() => setGuestSessionsModalVisible(true)}>
                <Text style={styles.switchSessionText}>Switch Guest Profile →</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity 
            style={styles.headerEditButton}
            onPress={() => router.push('/edit-profile')}
            activeOpacity={0.7}
          >
            <Edit3 size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#3B82F6"
            colors={['#3B82F6']}
          />
        }
      >
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Body Stats</Text>
            <TouchableOpacity 
              onPress={() => router.push('/weight-tracker')}
              style={styles.weightTrackerButton}
            >
              <TrendingDown size={16} color="#10B981" />
              <Text style={styles.weightTrackerText}>Weight Tracker</Text>
              <ChevronRight size={16} color="#10B981" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Scale size={24} color="#3B82F6" />
              </View>
              <Text style={styles.statValue}>{profile.weight} {profile.unitPreference === 'metric' ? 'kg' : 'lb'}</Text>
              <Text style={styles.statLabel}>Weight</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <TrendingUp size={24} color="#10B981" />
              </View>
              <Text style={styles.statValue}>{profile.height} {profile.unitPreference === 'metric' ? 'cm' : 'in'}</Text>
              <Text style={styles.statLabel}>Height</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Target size={24} color="#F59E0B" />
              </View>
              <Text style={styles.statValue}>
                {profile.bodyfat 
                  ? `${profile.bodyfat.toFixed(1)}%` 
                  : '—'}
              </Text>
              <Text style={styles.statLabel}>Body Fat</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Activity size={24} color="#8B5CF6" />
              </View>
              <Text style={styles.statValue}>{profile.age}</Text>
              <Text style={styles.statLabel}>Age</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daily Targets</Text>
          
          <View style={styles.targetCard}>
            <View style={styles.targetRow}>
              <Text style={styles.targetLabel}>Calories</Text>
              <Text style={styles.targetValue}>{macros.calories} kcal</Text>
            </View>
          </View>

          <View style={styles.targetCard}>
            <View style={styles.targetRow}>
              <Text style={styles.targetLabel}>Protein</Text>
              <Text style={styles.targetValue}>{macros.protein}g</Text>
            </View>
          </View>

          <View style={styles.targetCard}>
            <View style={styles.targetRow}>
              <Text style={styles.targetLabel}>Carbohydrates</Text>
              <Text style={styles.targetValue}>{macros.carbs}g</Text>
            </View>
          </View>

          <View style={styles.targetCard}>
            <View style={styles.targetRow}>
              <Text style={styles.targetLabel}>Fats</Text>
              <Text style={styles.targetValue}>{macros.fats}g</Text>
            </View>
          </View>
        </View>



        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Goals</Text>
            <TouchableOpacity 
              onPress={() => router.push('/edit-goals')}
              style={styles.editGoalsButton}
            >
              <Text style={styles.editGoalsText}>Edit Goals</Text>
              <ChevronRight size={16} color="#10B981" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.targetCard}>
            <View style={styles.targetRow}>
              <Text style={styles.targetLabel}>Goal Weight</Text>
              <Text style={styles.targetValue}>
                {profile.targetWeight || profile.weight} {profile.unitPreference === 'metric' ? 'kg' : 'lb'}
              </Text>
            </View>
          </View>

          <View style={styles.targetCard}>
            <View style={styles.targetRow}>
              <Text style={styles.targetLabel}>Goal Body Fat %</Text>
              <Text style={styles.targetValue}>
                {profile.bodyfat ? `${profile.bodyfat.toFixed(1)}%` : 'Not set'}
              </Text>
            </View>
          </View>

          <View style={styles.targetCard}>
            <View style={styles.targetRow}>
              <Text style={styles.targetLabel}>Daily Calorie Target</Text>
              <Text style={styles.targetValue}>{macros.calories} kcal</Text>
            </View>
          </View>

          <View style={styles.targetCard}>
            <View style={styles.targetRow}>
              <Text style={styles.targetLabel}>Macro Split</Text>
              <Text style={styles.targetValue}>
                {macros.protein}g / {macros.carbs}g / {macros.fats}g
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Activity & Goal</Text>
          
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Activity Level</Text>
            <Text style={styles.infoValue}>
              {profile.activityLevel.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Primary Goal</Text>
            <Text style={styles.infoValue}>{primaryGoalText}</Text>
          </View>

          {secondaryGoals.length > 0 && (
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>Additional Goals</Text>
              <Text style={styles.infoValue}>{secondaryGoals.map(g => getGoalText(g)).join(', ')}</Text>
            </View>
          )}
        </View>

        {user?.isGuest && (
          <View style={styles.section}>
            <View style={styles.guestNotice}>
              <Text style={styles.guestNoticeTitle}>Guest Mode Active</Text>
              <Text style={styles.guestNoticeText}>
                You&apos;re using a temporary guest profile. Your data will be deleted when you log out.
              </Text>
              <Text style={styles.guestNoticeText}>
                Guest Session: {user.guestSessionName}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      <Modal
        visible={guestSessionsModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setGuestSessionsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Guest Profiles</Text>
            <Text style={styles.modalSubtitle}>Switch between your guest sessions</Text>
            
            {guestSessions.map((session) => (
              <TouchableOpacity
                key={session.id}
                style={[
                  styles.guestSessionCard,
                  session.id === user?.id && styles.guestSessionCardActive,
                ]}
                onPress={() => handleSwitchGuestSession(session.id)}
                disabled={session.id === user?.id}
              >
                <View>
                  <Text style={styles.guestSessionName}>{session.guestSessionName}</Text>
                  <Text style={styles.guestSessionDate}>
                    Created: {new Date(session.createdAt).toLocaleDateString()}
                  </Text>
                </View>
                {session.id === user?.id && (
                  <View style={styles.activeIndicator}>
                    <Text style={styles.activeText}>Active</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setGuestSessionsModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Close</Text>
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
    paddingBottom: 30,
    paddingHorizontal: 24,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
    marginRight: 8,
  },
  headerEditButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  profileNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  profileName: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  proBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
  },
  proText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: '#F59E0B',
  },
  guestBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(107, 114, 128, 0.2)',
  },
  guestText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: '#6B7280',
  },
  switchSessionText: {
    fontSize: 13,
    color: '#93C5FD',
    marginTop: 4,
    fontWeight: '600' as const,
  },
  profileGoal: {
    fontSize: 16,
    color: '#DBEAFE',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  weightTrackerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#ECFDF5',
  },
  weightTrackerText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#10B981',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
  },
  editGoalsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#ECFDF5',
  },
  editGoalsText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#10B981',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    position: 'relative',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  editButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 4,
  },
  targetCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  targetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  targetValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  targetLabel: {
    fontSize: 16,
    color: '#6B7280',
  },
  targetValue: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#111827',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
  },
  editableInfoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoCardContent: {
    flex: 1,
  },
  optionButton: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  optionText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  referralCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  referralContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  referralInfo: {
    flex: 1,
  },
  referralLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  referralCode: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#10B981',
    marginBottom: 4,
    letterSpacing: 2,
  },
  referralHint: {
    fontSize: 12,
    color: '#9CA3AF',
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
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 24,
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
    backgroundColor: '#3B82F6',
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  guestNotice: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  guestNoticeTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#92400E',
    marginBottom: 8,
  },
  guestNoticeText: {
    fontSize: 14,
    color: '#78350F',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
    marginTop: -12,
  },
  guestSessionCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  guestSessionCardActive: {
    backgroundColor: '#DBEAFE',
    borderColor: '#3B82F6',
  },
  guestSessionName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 4,
  },
  guestSessionDate: {
    fontSize: 13,
    color: '#6B7280',
  },
  activeIndicator: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  activeText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
});
