import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Animated, TextInput, KeyboardAvoidingView, Platform, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Gift, Info } from 'lucide-react-native';
import { Stack, useRouter } from 'expo-router';
import { useUser } from '@/contexts/UserContext';
import { useAuth } from '@/contexts/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ReferralProgramScreen() {
  const router = useRouter();
  const { profile, redeemReferralCode } = useUser();
  const { setReferralState } = useAuth();
  const insets = useSafeAreaInsets();
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.8));
  const [referralInput, setReferralInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);

  useEffect(() => {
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
  }, []);



  const handleEnterCode = async () => {
    if (!referralInput.trim()) {
      Alert.alert('Error', 'Please enter a referral code');
      return;
    }
    
    setIsSubmitting(true);
    const result = await redeemReferralCode(referralInput.trim().toUpperCase());
    setIsSubmitting(false);
    
    if (result.success) {
      await setReferralState('entered');
      Alert.alert('Success!', result.message, [
        { text: 'Continue', onPress: () => router.replace('/onboarding') }
      ]);
    } else {
      Alert.alert('Invalid Code', result.message);
    }
  };

  const handleSkip = async () => {
    await setReferralState('skipped');
    console.log('✅ Referral skipped - proceeding to onboarding');
    router.replace('/onboarding');
  };

  const handleBackToLogin = () => {
    router.replace('/welcome');
  };



  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen 
        options={{ 
          headerShown: true,
          title: 'Referral Code (Optional)',
          headerLeft: () => (
            <TouchableOpacity onPress={handleBackToLogin} style={{ marginLeft: 8 }}>
              <Text style={{ color: '#8B5CF6', fontSize: 16, fontWeight: '600' }}>Back to Login</Text>
            </TouchableOpacity>
          ),
        }} 
      />

      <Animated.ScrollView 
        style={[styles.content, { opacity: fadeAnim }]} 
        contentContainerStyle={{ paddingBottom: insets.bottom + 140, paddingTop: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <LinearGradient
            colors={['#8B5CF6', '#3B82F6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <Gift size={56} color="#FFFFFF" />
            <Text style={styles.heroTitle}>Have a Referral Code?</Text>
            <Text style={styles.heroSubtitle}>
              Enter it now to unlock exclusive perks
            </Text>
          </LinearGradient>
        </Animated.View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Enter Referral Code</Text>
              <TouchableOpacity 
                onPress={() => setShowInfoModal(true)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Info size={20} color="#8B5CF6" />
              </TouchableOpacity>
            </View>
            <Text style={styles.sectionSubtitle}>Optional - you can skip this step</Text>
          </View>
          
          <View style={styles.perkCard}>
            <Text style={styles.perkText}>🎁 Get 14 days of Pro free</Text>
          </View>
          
          <View style={styles.inputCard}>
            <TextInput
              style={styles.referralInput}
              placeholder="Enter code here"
              placeholderTextColor="#9CA3AF"
              value={referralInput}
              onChangeText={(text) => setReferralInput(text.toUpperCase())}
              autoCapitalize="characters"
              maxLength={10}
              editable={!isSubmitting}
            />
            <TouchableOpacity
              style={[styles.enterButton, (!referralInput.trim() || isSubmitting) && styles.enterButtonDisabled]}
              onPress={handleEnterCode}
              disabled={!referralInput.trim() || isSubmitting}
            >
              <LinearGradient
                colors={referralInput.trim() && !isSubmitting ? ['#8B5CF6', '#3B82F6'] : ['#D1D5DB', '#9CA3AF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.enterButtonGradient}
              >
                <Text style={styles.enterButtonText}>{isSubmitting ? 'Checking...' : 'Submit Code'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>


      </Animated.ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        <TouchableOpacity
          style={styles.skipButton}
          onPress={handleSkip}
          disabled={isSubmitting}
        >
          <Text style={styles.skipButtonText}>Skip - I don&apos;t have a code</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={showInfoModal}
        animationType="fade"
        transparent
        onRequestClose={() => setShowInfoModal(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowInfoModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>About Pro Subscription</Text>
            <Text style={styles.modalText}>
              The Pro plan gives you access to advanced features, personalized workouts, and detailed nutrition tracking.
            </Text>
            <Text style={styles.modalText}>
              After the free trial ends, you can choose to upgrade anytime.
            </Text>
            <Text style={styles.modalHighlight}>
              No charges. No billing info required.
            </Text>
            <TouchableOpacity 
              style={styles.modalButton}
              onPress={() => setShowInfoModal(false)}
            >
              <Text style={styles.modalButtonText}>Got it</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    flex: 1,
  },
  heroCard: {
    alignItems: 'center',
    padding: 40,
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: 24,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#E0E7FF',
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },
  inputCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    gap: 16,
  },
  referralInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#111827',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    textAlign: 'center',
    letterSpacing: 2,
  },
  enterButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  enterButtonDisabled: {
    opacity: 0.5,
  },
  enterButtonGradient: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  enterButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },

  benefitsList: {
    gap: 12,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  benefitIcon: {
    fontSize: 20,
  },
  benefitText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#374151',
    flex: 1,
  },

  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  skipButton: {
    paddingVertical: 16,
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  perkCard: {
    backgroundColor: '#F5F3FF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 2,
    borderColor: '#E9D5FF',
    marginBottom: 16,
  },
  perkText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#8B5CF6',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 360,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 15,
    color: '#6B7280',
    lineHeight: 22,
    marginBottom: 12,
  },
  modalHighlight: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#8B5CF6',
    marginTop: 8,
    marginBottom: 20,
  },
  modalButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
});
