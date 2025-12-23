import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { CheckCircle2, ChevronRight, Sparkles } from 'lucide-react-native';
import { useEffect, useRef } from 'react';

export default function OnboardingCompleteScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        delay: 200,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim, slideAnim]);

  const handleContinue = () => {
    console.log('✅ User acknowledged onboarding completion - routing to dashboard');
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#8B5CF6', '#3B82F6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={[styles.content, { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 40 }]}>
          <Animated.View 
            style={[
              styles.iconContainer,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              }
            ]}
          >
            <View style={styles.iconCircle}>
              <CheckCircle2 size={80} color="#FFFFFF" strokeWidth={2.5} />
            </View>
            <View style={styles.sparklesContainer}>
              <Sparkles size={28} color="#FCD34D" style={styles.sparkleTopLeft} />
              <Sparkles size={24} color="#FCD34D" style={styles.sparkleTopRight} />
              <Sparkles size={22} color="#FCD34D" style={styles.sparkleBottomLeft} />
              <Sparkles size={26} color="#FCD34D" style={styles.sparkleBottomRight} />
            </View>
          </Animated.View>

          <Animated.View 
            style={[
              styles.textContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              }
            ]}
          >
            <Text style={styles.title}>You&apos;re All Set! 🎉</Text>
            <Text style={styles.subtitle}>
              You&apos;ve finished setting up your account!
            </Text>
            <Text style={styles.description}>
              Your personalized fitness and nutrition plan is ready. Let&apos;s start building strength and reaching your goals together.
            </Text>
          </Animated.View>

          <Animated.View 
            style={[
              styles.buttonContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              }
            ]}
          >
            <TouchableOpacity
              style={styles.continueButton}
              onPress={handleContinue}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={['#FFFFFF', '#F3F4F6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={styles.continueButtonGradient}
              >
                <Text style={styles.continueButtonText}>Get Started</Text>
                <ChevronRight size={24} color="#8B5CF6" />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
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
    flex: 1,
    paddingHorizontal: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 48,
    position: 'relative',
  },
  iconCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sparklesContainer: {
    position: 'absolute',
    width: 180,
    height: 180,
  },
  sparkleTopLeft: {
    position: 'absolute',
    top: 0,
    left: 10,
  },
  sparkleTopRight: {
    position: 'absolute',
    top: 10,
    right: 0,
  },
  sparkleBottomLeft: {
    position: 'absolute',
    bottom: 20,
    left: 0,
  },
  sparkleBottomRight: {
    position: 'absolute',
    bottom: 10,
    right: 20,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 36,
    fontWeight: '800' as const,
    color: '#FFFFFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: '#E0E7FF',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#C7D2FE',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 320,
  },
  buttonContainer: {
    width: '100%',
  },
  continueButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  continueButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 8,
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#8B5CF6',
  },
});
