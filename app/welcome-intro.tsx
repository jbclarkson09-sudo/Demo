import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ChevronRight, Award, Target, TrendingUp, Users } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useState } from 'react';

const WELCOME_SCREEN_SEEN_KEY = '@fitness_welcome_screen_seen_';

export default function WelcomeIntroScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showRestartMessage, setShowRestartMessage] = useState(false);
  const [restartMessage, setRestartMessage] = useState<string>('');

  useEffect(() => {
    if (!user) {
      router.replace('/welcome');
      return;
    }
    
    const checkRestartRequired = async () => {
      const message = await AsyncStorage.getItem('@fitness_onboarding_restart_message');
      if (message) {
        setShowRestartMessage(true);
        setRestartMessage(message);
        await AsyncStorage.removeItem('@fitness_onboarding_restart_message');
        console.log('⚠️ Displaying onboarding restart message:', message);
      }
    };
    
    checkRestartRequired();
  }, [user, router]);

  const handleContinue = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      await AsyncStorage.setItem(`${WELCOME_SCREEN_SEEN_KEY}${user.id}`, 'true');
      console.log('✅ Welcome screen marked as seen');
      router.replace('/referral-program');
    } catch (error) {
      console.error('Error marking welcome screen as seen:', error);
      router.replace('/referral-program');
    }
  };

  const handleSkip = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      await AsyncStorage.setItem(`${WELCOME_SCREEN_SEEN_KEY}${user.id}`, 'true');
      console.log('✅ Welcome screen skipped');
      router.replace('/referral-program');
    } catch (error) {
      console.error('Error marking welcome screen as seen:', error);
      router.replace('/referral-program');
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#8B5CF6', '#3B82F6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <ScrollView 
          contentContainerStyle={[
            styles.content, 
            { 
              paddingTop: insets.top + 40, 
              paddingBottom: insets.bottom + 20 
            }
          ]}
          showsVerticalScrollIndicator={false}
        >
          {showRestartMessage && (
            <View style={styles.restartMessageCard}>
              <Text style={styles.restartMessageTitle}>⚠️ Profile Setup Required</Text>
              <Text style={styles.restartMessageText}>
                {restartMessage || 'Please complete onboarding to set up your profile.'}
              </Text>
            </View>
          )}
          
          <View style={styles.headerSection}>
            <Text style={styles.mainTitle}>Welcome to Unnamed Fitness Tracking Demo App 💪</Text>
            <Text style={styles.subtitle}>
              Your journey to strength and confidence starts here
            </Text>
          </View>

          <View style={styles.cardsContainer}>
            <View style={styles.card}>
              <View style={styles.iconCircle}>
                <Target size={24} color="#8B5CF6" />
              </View>
              <Text style={styles.cardTitle}>What Unnamed Fitness Tracking Demo App Is About</Text>
              <Text style={styles.cardDescription}>
                Unnamed Fitness Tracking Demo App helps you build strength and confidence through a balanced approach to fitness and nutrition. 
                Every feature is built to simplify your progress — giving you clear structure, purpose, and results you can see.
              </Text>
            </View>

            <View style={styles.card}>
              <View style={styles.iconCircle}>
                <Award size={24} color="#8B5CF6" />
              </View>
              <Text style={styles.cardTitle}>Why You&apos;ll Love It</Text>
              <View style={styles.bulletList}>
                <View style={styles.bulletItem}>
                  <View style={styles.bullet} />
                  <Text style={styles.bulletText}>Personalized plans that fit your goals</Text>
                </View>
                <View style={styles.bulletItem}>
                  <View style={styles.bullet} />
                  <Text style={styles.bulletText}>Tools that track your workouts and meals with precision</Text>
                </View>
                <View style={styles.bulletItem}>
                  <View style={styles.bullet} />
                  <Text style={styles.bulletText}>Guidance that keeps you consistent — not overwhelmed</Text>
                </View>
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.iconCircle}>
                <TrendingUp size={24} color="#8B5CF6" />
              </View>
              <Text style={styles.cardTitle}>Navigating the App</Text>
              <View style={styles.bulletList}>
                <View style={styles.bulletItem}>
                  <View style={styles.bullet} />
                  <Text style={styles.bulletText}><Text style={styles.boldText}>Dashboard:</Text> Track your strength, nutrition, and daily habits</Text>
                </View>
                <View style={styles.bulletItem}>
                  <View style={styles.bullet} />
                  <Text style={styles.bulletText}><Text style={styles.boldText}>Workouts:</Text> Follow your custom training program</Text>
                </View>
                <View style={styles.bulletItem}>
                  <View style={styles.bullet} />
                  <Text style={styles.bulletText}><Text style={styles.boldText}>Nutrition:</Text> Learn what fuels your goals and monitor your intake</Text>
                </View>
                <View style={styles.bulletItem}>
                  <View style={styles.bullet} />
                  <Text style={styles.bulletText}><Text style={styles.boldText}>Profile:</Text> Update goals, injury info, and medical details anytime</Text>
                </View>
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.iconCircle}>
                <Users size={24} color="#8B5CF6" />
              </View>
              <Text style={styles.cardTitle}>Referral & Perks Reminder</Text>
              <Text style={styles.cardDescription}>
                Earn a <Text style={styles.highlightText}>14-day free Pro Subscription</Text> when you use a friend&apos;s referral code. 
                You&apos;ll be able to enter it next — or skip and do it later.
              </Text>
            </View>
            
            <View style={styles.tipCard}>
              <Text style={styles.tipText}>💡 Tap the ℹ️ icon throughout the app to see helpful tips and explanations.</Text>
            </View>
          </View>
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
          <TouchableOpacity 
            style={styles.skipButton}
            onPress={handleSkip}
            disabled={isLoading}
          >
            <Text style={styles.skipButtonText}>Skip</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
            disabled={isLoading}
          >
            <LinearGradient
              colors={['#FFFFFF', '#F3F4F6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.continueButtonGradient}
            >
              <Text style={styles.continueButtonText}>Continue</Text>
              <ChevronRight size={20} color="#8B5CF6" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    flexGrow: 1,
  },
  headerSection: {
    marginBottom: 32,
  },
  mainTitle: {
    fontSize: 36,
    fontWeight: '800' as const,
    color: '#FFFFFF',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 17,
    color: '#E0E7FF',
    textAlign: 'center',
    lineHeight: 24,
  },
  cardsContainer: {
    gap: 20,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
  },
  cardDescription: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 22,
  },
  bulletList: {
    gap: 12,
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#8B5CF6',
    marginTop: 7,
  },
  bulletText: {
    flex: 1,
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 22,
  },
  boldText: {
    fontWeight: '700' as const,
    color: '#111827',
  },
  highlightText: {
    fontWeight: '700' as const,
    color: '#8B5CF6',
  },
  tipCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E0E7FF',
    borderStyle: 'dashed' as const,
  },
  tipText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    textAlign: 'center',
  },
  restartMessageCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  restartMessageTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#78350F',
    marginBottom: 8,
  },
  restartMessageText: {
    fontSize: 14,
    color: '#92400E',
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 12,
    backgroundColor: 'transparent',
  },
  skipButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100,
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  continueButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  continueButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#8B5CF6',
  },
});
