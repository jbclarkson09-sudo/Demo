import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, Stack } from 'expo-router';
import { Dumbbell, Info, Target, TrendingUp, Shield, Sparkles, Check, AlertCircle, Package, Code, RefreshCw } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { useUser } from '@/contexts/UserContext';
import { useAuth } from '@/contexts/AuthContext';

const ABOUT_SCREEN_VIEWED_KEY = '@fitness_about_screen_viewed';
const APP_VERSION = '1.0.0';
const BUILD_NUMBER = '100';
const LAST_UPDATED = '2025-01-18';

export default function AboutScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, hasCompletedOnboarding } = useUser();
  const { user } = useAuth();
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [systemStatus, setSystemStatus] = useState<{
    authStatus: 'ok' | 'error';
    dataStatus: 'ok' | 'error';
    storageStatus: 'ok' | 'error';
  }>({ authStatus: 'ok', dataStatus: 'ok', storageStatus: 'ok' });

  useEffect(() => {
    checkOnboardingStatus();
    checkSystemHealth();
  }, []);

  const checkOnboardingStatus = async () => {
    try {
      const viewed = await AsyncStorage.getItem(ABOUT_SCREEN_VIEWED_KEY);
      if (!viewed) {
        setIsOnboarding(true);
      }
    } catch (error) {
      console.error('Error checking about screen status:', error);
    }
  };

  const checkSystemHealth = async () => {
    try {
      const authStatus = user ? 'ok' : 'error';
      const dataStatus = profile ? 'ok' : 'error';
      
      let storageStatus: 'ok' | 'error' = 'ok';
      try {
        await AsyncStorage.setItem('@health_check', 'test');
        await AsyncStorage.removeItem('@health_check');
      } catch {
        storageStatus = 'error';
      }

      setSystemStatus({ authStatus, dataStatus, storageStatus });
    } catch (error) {
      console.error('Error checking system health:', error);
    }
  };

  const markAsViewed = async () => {
    try {
      await AsyncStorage.setItem(ABOUT_SCREEN_VIEWED_KEY, 'true');
    } catch (error) {
      console.error('Error marking about screen as viewed:', error);
    }
  };

  const handleContinue = async () => {
    await markAsViewed();
    if (isOnboarding) {
      router.replace('/onboarding');
    } else {
      router.back();
    }
  };

  const handleSkip = async () => {
    await markAsViewed();
    if (isOnboarding) {
      router.replace('/onboarding');
    } else {
      router.back();
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'About Unnamed Fitness Tracking Demo App',
          headerStyle: { backgroundColor: '#8B5CF6' },
          headerTintColor: '#FFFFFF',
        }} 
      />

      <LinearGradient
        colors={['#8B5CF6', '#3B82F6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 20 }]}
      >
        <View style={styles.headerContent}>
          <Dumbbell size={40} color="#FFFFFF" />
          <Text style={styles.headerTitle}>Unnamed Fitness Tracking Demo App</Text>
          <Text style={styles.headerSubtitle}>Your Personal Fitness Journey</Text>
          <View style={styles.versionBadge}>
            <Text style={styles.versionText}>v{APP_VERSION}</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={styles.introText}>
            This app helps you grow stronger, stay consistent, and track your progress with precision. Every workout, every meal, every day — personalized for your goals.
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Package size={24} color="#8B5CF6" />
            <Text style={styles.sectionTitle}>App Information</Text>
          </View>
          
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Version</Text>
              <Text style={styles.infoValue}>{APP_VERSION} (Build {BUILD_NUMBER})</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Last Updated</Text>
              <Text style={styles.infoValue}>{LAST_UPDATED}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Platform</Text>
              <Text style={styles.infoValue}>{Platform.OS === 'ios' ? 'iOS' : Platform.OS === 'android' ? 'Android' : 'Web'}</Text>
            </View>
            {user && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Account Type</Text>
                <Text style={styles.infoValue}>{user.isGuest ? 'Guest' : 'Registered'}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <RefreshCw size={24} color="#8B5CF6" />
            <Text style={styles.sectionTitle}>What&apos;s New in v{APP_VERSION}</Text>
          </View>
          
          <View style={styles.changelogCard}>
            <View style={styles.changelogItem}>
              <Check size={18} color="#10B981" />
              <Text style={styles.changelogText}>Fixed: Data persistence across all sessions</Text>
            </View>
            <View style={styles.changelogItem}>
              <Check size={18} color="#10B981" />
              <Text style={styles.changelogText}>Fixed: Login flow and onboarding state management</Text>
            </View>
            <View style={styles.changelogItem}>
              <Check size={18} color="#10B981" />
              <Text style={styles.changelogText}>Added: Units toggle in Settings</Text>
            </View>
            <View style={styles.changelogItem}>
              <Check size={18} color="#10B981" />
              <Text style={styles.changelogText}>Enhanced: Workout generation with better time correlation</Text>
            </View>
            <View style={styles.changelogItem}>
              <Check size={18} color="#10B981" />
              <Text style={styles.changelogText}>Improved: Data integrity checks on startup</Text>
            </View>
            <View style={styles.changelogItem}>
              <Check size={18} color="#10B981" />
              <Text style={styles.changelogText}>Polished: UI consistency and alignment</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Code size={24} color="#8B5CF6" />
            <Text style={styles.sectionTitle}>System Status</Text>
          </View>
          
          <View style={styles.statusCard}>
            <View style={styles.statusRow}>
              <View style={styles.statusLeft}>
                {systemStatus.authStatus === 'ok' ? (
                  <Check size={20} color="#10B981" />
                ) : (
                  <AlertCircle size={20} color="#EF4444" />
                )}
                <Text style={styles.statusLabel}>Authentication</Text>
              </View>
              <Text style={[styles.statusValue, systemStatus.authStatus === 'ok' ? styles.statusOk : styles.statusError]}>
                {systemStatus.authStatus === 'ok' ? 'Active' : 'Inactive'}
              </Text>
            </View>
            
            <View style={styles.statusRow}>
              <View style={styles.statusLeft}>
                {systemStatus.dataStatus === 'ok' ? (
                  <Check size={20} color="#10B981" />
                ) : (
                  <AlertCircle size={20} color="#EF4444" />
                )}
                <Text style={styles.statusLabel}>User Data</Text>
              </View>
              <Text style={[styles.statusValue, systemStatus.dataStatus === 'ok' ? styles.statusOk : styles.statusError]}>
                {systemStatus.dataStatus === 'ok' ? 'Loaded' : 'Missing'}
              </Text>
            </View>
            
            <View style={styles.statusRow}>
              <View style={styles.statusLeft}>
                {systemStatus.storageStatus === 'ok' ? (
                  <Check size={20} color="#10B981" />
                ) : (
                  <AlertCircle size={20} color="#EF4444" />
                )}
                <Text style={styles.statusLabel}>Storage</Text>
              </View>
              <Text style={[styles.statusValue, systemStatus.storageStatus === 'ok' ? styles.statusOk : styles.statusError]}>
                {systemStatus.storageStatus === 'ok' ? 'Operational' : 'Error'}
              </Text>
            </View>
            
            {hasCompletedOnboarding !== undefined && (
              <View style={styles.statusRow}>
                <View style={styles.statusLeft}>
                  {hasCompletedOnboarding ? (
                    <Check size={20} color="#10B981" />
                  ) : (
                    <AlertCircle size={20} color="#F59E0B" />
                  )}
                  <Text style={styles.statusLabel}>Onboarding</Text>
                </View>
                <Text style={[styles.statusValue, hasCompletedOnboarding ? styles.statusOk : styles.statusWarning]}>
                  {hasCompletedOnboarding ? 'Complete' : 'Incomplete'}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Sparkles size={24} color="#8B5CF6" />
            <Text style={styles.sectionTitle}>What Makes Us Different</Text>
          </View>
          
          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: '#EDE9FE' }]}>
                <Target size={20} color="#8B5CF6" />
              </View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Scientifically Backed Workouts</Text>
                <Text style={styles.featureDescription}>
                  Every exercise is tailored to your body using proven training principles
                </Text>
              </View>
            </View>

            <View style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: '#DBEAFE' }]}>
                <TrendingUp size={20} color="#3B82F6" />
              </View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Nutrition Tracking Made Simple</Text>
                <Text style={styles.featureDescription}>
                  Track calories and macros effortlessly with our intuitive interface
                </Text>
              </View>
            </View>

            <View style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: '#D1FAE5' }]}>
                <Shield size={20} color="#10B981" />
              </View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Honest Data, Real Results</Text>
                <Text style={styles.featureDescription}>
                  No gimmicks, no shortcuts — just science-based progress tracking
                </Text>
              </View>
            </View>

            <View style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: '#FEF3C7' }]}>
                <Dumbbell size={20} color="#F59E0B" />
              </View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Long-Term Health Focus</Text>
                <Text style={styles.featureDescription}>
                  Designed for sustainable progress, not quick fixes
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Shield size={24} color="#8B5CF6" />
            <Text style={styles.sectionTitle}>Legal Information</Text>
          </View>
          
          <View style={styles.legalButtons}>
            <TouchableOpacity 
              style={styles.legalButton}
              onPress={() => router.push('/terms')}
              activeOpacity={0.7}
            >
              <Text style={styles.legalButtonText}>Terms & Conditions</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.legalButton}
              onPress={() => router.push('/privacy')}
              activeOpacity={0.7}
            >
              <Text style={styles.legalButtonText}>Privacy Policy</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Info size={24} color="#8B5CF6" />
            <Text style={styles.sectionTitle}>Tips for Using the App</Text>
          </View>
          
          <View style={styles.tipsList}>
            <View style={styles.tipItem}>
              <Text style={styles.tipBullet}>💡</Text>
              <Text style={styles.tipText}>
                Tap any &quot;i&quot; icon to learn more about what something means
              </Text>
            </View>

            <View style={styles.tipItem}>
              <Text style={styles.tipBullet}>⚙️</Text>
              <Text style={styles.tipText}>
                You can adjust goals anytime in Settings
              </Text>
            </View>

            <View style={styles.tipItem}>
              <Text style={styles.tipBullet}>❓</Text>
              <Text style={styles.tipText}>
                Need help? Visit Support in the menu
              </Text>
            </View>

            <View style={styles.tipItem}>
              <Text style={styles.tipBullet}>📊</Text>
              <Text style={styles.tipText}>
                Track daily to see the most accurate progress trends
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        {isOnboarding && (
          <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
            <Text style={styles.skipButtonText}>Skip</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          style={[styles.continueButton, !isOnboarding && styles.continueButtonFullWidth]}
          onPress={handleContinue}
        >
          <LinearGradient
            colors={['#8B5CF6', '#3B82F6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.continueButtonGradient}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingBottom: 40,
    paddingHorizontal: 24,
  },
  headerContent: {
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 18,
    color: '#E0E7FF',
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 32,
  },
  introText: {
    fontSize: 17,
    lineHeight: 28,
    color: '#374151',
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#111827',
  },
  featuresList: {
    gap: 16,
  },
  featureItem: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 14,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureContent: {
    flex: 1,
    gap: 4,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
  },
  featureDescription: {
    fontSize: 14,
    lineHeight: 20,
    color: '#6B7280',
  },
  tipsList: {
    gap: 14,
  },
  tipItem: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  tipBullet: {
    fontSize: 20,
  },
  tipText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: '#374151',
  },
  bottomSpacer: {
    height: 20,
  },
  versionBadge: {
    marginTop: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  versionText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 15,
    fontWeight: '500' as const,
    color: '#6B7280',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#111827',
  },
  changelogCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 12,
  },
  changelogItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  changelogText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: '#374151',
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 16,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusLabel: {
    fontSize: 15,
    fontWeight: '500' as const,
    color: '#374151',
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600' as const,
  },
  statusOk: {
    color: '#10B981',
  },
  statusError: {
    color: '#EF4444',
  },
  statusWarning: {
    color: '#F59E0B',
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  skipButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  continueButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  continueButtonFullWidth: {
    flex: 1,
  },
  continueButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  legalButtons: {
    gap: 12,
  },
  legalButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  legalButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#8B5CF6',
    textAlign: 'center',
  },
});
