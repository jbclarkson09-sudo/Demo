import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Mail, Lock, Apple, Eye, EyeOff } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signIn } = useAuth();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  console.log('Welcome screen loaded');

  const handleSignIn = async () => {
    if (!username.trim() || !password.trim()) {
      setError('Username and password are required');
      return;
    }

    console.log('🔄 Starting login...');
    setIsLoading(true);
    setError('');
    
    const timeoutId = setTimeout(() => {
      console.log('⚠️ Login timeout - clearing loading state');
      setIsLoading(false);
      setError('Login is taking longer than expected. Please try again.');
    }, 10000);
    
    try {
      const result = await signIn(username.toLowerCase(), password);
      clearTimeout(timeoutId);
      
      if (result.success) {
        console.log('✅ Login successful - user authenticated');
        console.log('✅ Routing handled by navigation logic in _layout.tsx');
        console.log('📍 Navigation will check onboarding status and route accordingly');
        setIsLoading(false);
      } else {
        console.log('❌ Login failed:', result.error);
        setError(result.error || 'Unable to log in');
        setIsLoading(false);
      }
    } catch (error) {
      clearTimeout(timeoutId);
      console.error('❌ Login error:', error);
      setError('Connection issue, try again');
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('Google and Apple sign-up coming soon');
  };

  const handleAppleSignIn = async () => {
    setError('Google and Apple sign-up coming soon');
  };



  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#8B5CF6', '#3B82F6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <KeyboardAvoidingView 
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={[styles.content, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 20 }]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
          <View style={styles.logoSection}>
            <Text style={styles.appName}>UNNAMED FITNESS TRACKING DEMO APP</Text>
          </View>

          <View style={styles.formSection}>
            <View style={styles.inputContainer}>
              <Mail size={18} color="#FFFFFF" style={styles.inputIcon} />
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
                placeholder="Password"
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={password}
                onChangeText={(text) => { setPassword(text); setError(''); }}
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

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TouchableOpacity 
              style={[styles.primaryButton, isLoading && styles.buttonDisabled]} 
              onPress={handleSignIn}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              {isLoading ? (
                <ActivityIndicator color="#8B5CF6" size="small" />
              ) : (
                <Text style={styles.primaryButtonText}>Log In with Username</Text>
              )}
            </TouchableOpacity>

            <View style={styles.linksContainer}>
              <TouchableOpacity 
                disabled={isLoading}
                onPress={() => {
                  setError('Password recovery coming soon! For now, please contact support.');
                }}
              >
                <Text style={styles.linkText}>Forgot Username?</Text>
              </TouchableOpacity>
              <Text style={styles.linkDivider}>•</Text>
              <TouchableOpacity 
                disabled={isLoading}
                onPress={() => {
                  setError('Password recovery coming soon! For now, please contact support.');
                }}
              >
                <Text style={styles.linkText}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.dividerSection}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.socialSection}>
            <TouchableOpacity 
              style={[styles.socialMethodButton, isLoading && styles.buttonDisabled]} 
              onPress={handleGoogleSignIn}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              <Mail size={22} color="#FFFFFF" style={styles.socialIcon} />
              <Text style={styles.socialMethodText}>Log in with Google</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.socialMethodButton, isLoading && styles.buttonDisabled]} 
              onPress={handleAppleSignIn}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              <Apple size={22} color="#FFFFFF" style={styles.socialIcon} />
              <Text style={styles.socialMethodText}>Log in with Apple</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <TouchableOpacity 
              onPress={() => router.push('/signup')}
              disabled={isLoading}
            >
              <Text style={styles.signUpText}>Don&apos;t have an account? <Text style={styles.signUpLink}>Sign up</Text></Text>
            </TouchableOpacity>
            <View style={styles.footerDividerContainer}>
              <View style={styles.footerDividerLine} />
            </View>
            <Text style={styles.footerText}>By continuing, you agree to our</Text>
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
          </ScrollView>
        </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 32,
    justifyContent: 'center',
    gap: 24,
  },
  logoSection: {
    alignItems: 'center',
  },
  appName: {
    fontSize: 38,
    fontWeight: '900' as const,
    color: '#FFFFFF',
    letterSpacing: 2,
    textAlign: 'center',
  },
  formSection: {
    gap: 10,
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
  linksContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  linkText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: '600' as const,
  },
  linkDivider: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.5)',
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '600' as const,
    marginTop: -4,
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
    overflow: 'hidden',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#8B5CF6',
  },

  dividerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
  socialSection: {
    gap: 10,
  },
  socialMethodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    height: 50,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    gap: 10,
  },
  socialIcon: {
    marginRight: 4,
  },
  socialMethodText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  guestButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 12,
    height: 48,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  guestButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  footer: {
    alignItems: 'center',
    marginTop: 16,
    gap: 4,
  },
  footerText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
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
  signUpText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 12,
  },
  signUpLink: {
    color: '#FFFFFF',
    fontWeight: '700' as const,
    textDecorationLine: 'underline',
  },
  footerDividerContainer: {
    marginBottom: 12,
  },
  footerDividerLine: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
});
