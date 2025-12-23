import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform, Animated, Easing, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Mail, Lock, Apple, Eye, EyeOff, User, ArrowLeft } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect, useRef } from 'react';

export default function SignUpScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signUp } = useAuth();
  
  const [signUpMethod, setSignUpMethod] = useState<'options' | 'username'>('options');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, label: '', color: '' });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const calculatePasswordStrength = (pwd: string) => {
    if (!pwd) return { score: 0, label: '', color: '' };
    
    let score = 0;
    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[^a-zA-Z\d]/.test(pwd)) score++;
    
    if (score <= 1) return { score: 1, label: 'Weak', color: '#EF4444' };
    if (score === 2) return { score: 2, label: 'Fair', color: '#F59E0B' };
    if (score === 3) return { score: 3, label: 'Good', color: '#10B981' };
    if (score >= 4) return { score: 4, label: 'Strong', color: '#10B981' };
    return { score: 0, label: '', color: '' };
  };

  const handleGoogleSignUp = async () => {
    setError('Google and Apple sign-up coming soon');
  };

  const handleAppleSignUp = async () => {
    setError('Google and Apple sign-up coming soon');
  };

  const handleUsernameSignUp = async () => {
    if (!username.trim()) {
      setError('Username is required');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      console.log('🔄 Starting signup for username:', username.toLowerCase());
      const result = await signUp(username.toLowerCase(), password);
      
      if (result.success) {
        console.log('✅ Sign-up successful - account created, navigating to welcome intro');
        router.replace('/welcome-intro');
      } else {
        console.error('❌ Sign-up failed:', result.error);
        setError(result.error || 'Sign-up failed. Please try again.');
        setIsLoading(false);
      }
    } catch (error) {
      console.error('❌ Sign-up error:', error);
      setError('An unexpected error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  const renderOptions = () => (
    <Animated.View style={[
      styles.optionsContainer,
      { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
    ]}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => router.back()}
          style={styles.backButton}
          disabled={isLoading}
        >
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Create Account</Text>
        <View style={styles.backButton} />
      </View>

      <View style={styles.methodsContainer}>
        <TouchableOpacity 
          style={[styles.methodButton, isLoading && styles.buttonDisabled]}
          onPress={handleGoogleSignUp}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          <Mail size={22} color="#FFFFFF" style={styles.methodIcon} />
          <Text style={styles.methodButtonText}>Sign up with Google</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.methodButton, isLoading && styles.buttonDisabled]}
          onPress={handleAppleSignUp}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          <Apple size={22} color="#FFFFFF" style={styles.methodIcon} />
          <Text style={styles.methodButtonText}>Sign up with Apple</Text>
        </TouchableOpacity>

        <View style={styles.dividerSection}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity 
          style={[styles.methodButton, isLoading && styles.buttonDisabled]}
          onPress={() => setSignUpMethod('username')}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          <User size={22} color="#FFFFFF" style={styles.methodIcon} />
          <Text style={styles.methodButtonText}>Sign up with Username</Text>
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <View style={styles.footer}>
        <TouchableOpacity 
          onPress={() => router.back()}
          disabled={isLoading}
        >
          <Text style={styles.loginText}>Already have an account? <Text style={styles.loginLink}>Log in</Text></Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  const renderUsernameForm = () => (
    <Animated.View style={[
      styles.formContainer,
      { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
    ]}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => setSignUpMethod('options')}
          style={styles.backButton}
          disabled={isLoading}
        >
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Create Account</Text>
        <View style={styles.backButton} />
      </View>

      <View style={styles.inputsContainer}>
        <View style={styles.inputContainer}>
          <User size={18} color="#FFFFFF" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Username"
            placeholderTextColor="rgba(255, 255, 255, 0.5)"
            value={username}
            onChangeText={(text) => { setUsername(text.toLowerCase()); setError(''); }}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!isLoading}
            autoComplete="username"
            textContentType="username"
            keyboardType="email-address"
          />
        </View>

        <View style={styles.inputContainer}>
          <Lock size={18} color="#FFFFFF" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Password (min 8 characters)"
            placeholderTextColor="rgba(255, 255, 255, 0.5)"
            value={password}
            onChangeText={(text) => { setPassword(text); setError(''); setPasswordStrength(calculatePasswordStrength(text)); }}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!isLoading}
          />
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeIcon}
          >
            {showPassword ? (
              <EyeOff size={18} color="rgba(255, 255, 255, 0.7)" />
            ) : (
              <Eye size={18} color="rgba(255, 255, 255, 0.7)" />
            )}
          </TouchableOpacity>
        </View>

        {password.length > 0 && (
          <View style={styles.passwordStrengthContainer}>
            <View style={styles.strengthBars}>
              {[1, 2, 3, 4].map((bar) => (
                <View
                  key={bar}
                  style={[
                    styles.strengthBar,
                    bar <= passwordStrength.score && { backgroundColor: passwordStrength.color }
                  ]}
                />
              ))}
            </View>
            <Text style={[styles.strengthLabel, { color: passwordStrength.color }]}>
              {passwordStrength.label}
            </Text>
          </View>
        )}

        <View style={styles.inputContainer}>
          <Lock size={18} color="#FFFFFF" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Confirm Password"
            placeholderTextColor="rgba(255, 255, 255, 0.5)"
            value={confirmPassword}
            onChangeText={(text) => { setConfirmPassword(text); setError(''); }}
            secureTextEntry={!showConfirmPassword}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!isLoading}
          />
          <TouchableOpacity
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            style={styles.eyeIcon}
          >
            {showConfirmPassword ? (
              <EyeOff size={18} color="rgba(255, 255, 255, 0.7)" />
            ) : (
              <Eye size={18} color="rgba(255, 255, 255, 0.7)" />
            )}
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <TouchableOpacity 
          style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
          onPress={handleUsernameSignUp}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color="#8B5CF6" size="small" />
              <Text style={styles.loadingText}>Creating account...</Text>
            </View>
          ) : (
            <Text style={styles.primaryButtonText}>Create Account</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity 
          onPress={() => router.back()}
          disabled={isLoading}
        >
          <Text style={styles.loginText}>Already have an account? <Text style={styles.loginLink}>Log in</Text></Text>
        </TouchableOpacity>
        <Text style={styles.footerText}>By signing up, you agree to our</Text>
        <View style={styles.footerLinks}>
          <TouchableOpacity onPress={() => router.push('/terms')}>
            <Text style={styles.footerLink}>Terms & Conditions</Text>
          </TouchableOpacity>
          <Text style={styles.footerDivider}>and</Text>
          <TouchableOpacity onPress={() => router.push('/privacy')}>
            <Text style={styles.footerLink}>Privacy Policy</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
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
              paddingTop: insets.top + 20, 
              paddingBottom: insets.bottom + 20 
            }
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {signUpMethod === 'options' ? renderOptions() : renderUsernameForm()}
        </ScrollView>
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
    flexGrow: 1,
    paddingHorizontal: 32,
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  optionsContainer: {
    gap: 24,
  },
  formContainer: {
    gap: 24,
  },
  methodsContainer: {
    gap: 12,
  },
  methodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    height: 54,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    gap: 10,
  },
  methodIcon: {
    marginRight: 4,
  },
  methodButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  dividerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 8,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  dividerText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '500' as const,
  },
  inputsContainer: {
    gap: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 50,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500' as const,
  },
  eyeIcon: {
    padding: 4,
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '600' as const,
  },
  primaryButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#8B5CF6',
  },
  footer: {
    alignItems: 'center',
    marginTop: 24,
    gap: 8,
  },
  loginText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  loginLink: {
    color: '#FFFFFF',
    fontWeight: '700' as const,
    textDecorationLine: 'underline',
  },
  footerText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: 8,
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  footerLink: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600' as const,
    textDecorationLine: 'underline',
  },
  footerDivider: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#8B5CF6',
  },
  passwordStrengthContainer: {
    marginTop: -4,
    marginBottom: 8,
  },
  strengthBars: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  strengthLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    textAlign: 'right' as const,
  },
});
