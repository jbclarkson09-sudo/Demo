import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Animated, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Gift, CheckCircle } from 'lucide-react-native';
import { Stack, useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useReferralLink } from '@/contexts/ReferralLinkContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ClaimReferralScreen() {
  const router = useRouter();
  const { isAuthenticated, markReferralClaimed } = useAuth();
  const { pendingReferralLink, clearPendingReferral } = useReferralLink();
  const insets = useSafeAreaInsets();
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.8));
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      Alert.alert(
        'Already Logged In',
        'Referrals can only be claimed by new users.',
        [{ text: 'OK', onPress: () => router.replace('/(tabs)') }]
      );
      return;
    }

    if (!pendingReferralLink) {
      router.replace('/welcome');
      return;
    }

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isAuthenticated, pendingReferralLink]);

  const handleClaimReferral = async () => {
    if (!pendingReferralLink) {
      Alert.alert('Error', 'No referral code found');
      return;
    }

    setIsProcessing(true);

    await markReferralClaimed(pendingReferralLink.referrerCode);
    
    Alert.alert(
      'Referral Detected!',
      `You were referred by code: ${pendingReferralLink.referrerCode}\n\nContinue to create your account.`,
      [{
        text: 'Continue to Sign Up',
        onPress: async () => {
          console.log('✅ Referral claimed, routing to signup');
          router.replace('/signup');
        }
      }]
    );
  };

  const handleSkip = async () => {
    await clearPendingReferral();
    console.log('✅ Referral skipped - proceeding to normal signup');
    router.replace('/welcome');
  };

  if (!pendingReferralLink) {
    return null;
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen 
        options={{ 
          headerShown: false,
        }} 
      />

      <LinearGradient
        colors={['#8B5CF6', '#3B82F6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <Animated.ScrollView 
          style={[styles.content, { opacity: fadeAnim }]} 
          contentContainerStyle={{ 
            paddingBottom: insets.bottom + 140, 
            paddingTop: insets.top + 60,
            paddingHorizontal: 24,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <View style={styles.heroCard}>
              <Gift size={72} color="#8B5CF6" />
              <Text style={styles.heroTitle}>You&apos;ve Been Referred!</Text>
              <Text style={styles.heroSubtitle}>
                Someone shared this app with you
              </Text>
            </View>
          </Animated.View>

          <View style={styles.section}>
            <View style={styles.codeCard}>
              <Text style={styles.codeLabel}>Referral Code</Text>
              <Text style={styles.codeValue}>{pendingReferralLink.referrerCode}</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>What happens next?</Text>
            
            <View style={styles.benefitsList}>
              <View style={styles.benefitItem}>
                <CheckCircle size={24} color="#10B981" style={styles.benefitIcon} />
                <Text style={styles.benefitText}>Claim your exclusive welcome bonus</Text>
              </View>

              <View style={styles.benefitItem}>
                <CheckCircle size={24} color="#10B981" style={styles.benefitIcon} />
                <Text style={styles.benefitText}>Create your account in just a few steps</Text>
              </View>

              <View style={styles.benefitItem}>
                <CheckCircle size={24} color="#10B981" style={styles.benefitIcon} />
                <Text style={styles.benefitText}>Start your fitness journey with perks</Text>
              </View>
            </View>
          </View>
        </Animated.ScrollView>

        <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
          <TouchableOpacity
            style={styles.claimButton}
            onPress={handleClaimReferral}
            disabled={isProcessing}
          >
            <LinearGradient
              colors={['#FFFFFF', '#F3F4F6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.claimButtonGradient}
            >
              <Text style={styles.claimButtonText}>
                {isProcessing ? 'Processing...' : 'Claim Referral & Sign Up'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.skipButton}
            onPress={handleSkip}
            disabled={isProcessing}
          >
            <Text style={styles.skipButtonText}>Skip</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </KeyboardAvoidingView>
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
    flex: 1,
  },
  heroCard: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  section: {
    marginBottom: 32,
  },
  codeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  codeLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6B7280',
    marginBottom: 8,
  },
  codeValue: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: '#8B5CF6',
    letterSpacing: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#FFFFFF',
    marginBottom: 16,
  },
  benefitsList: {
    gap: 12,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  benefitIcon: {
    flexShrink: 0,
  },
  benefitText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
    flex: 1,
  },
  footer: {
    position: 'absolute' as const,
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    gap: 12,
  },
  claimButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  claimButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  claimButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#8B5CF6',
  },
  skipButton: {
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
});
