import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { User, Check, X, AlertCircle } from 'lucide-react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useUser } from '@/contexts/UserContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ACCOUNTS_KEY = '@fitness_accounts';
interface StoredAccount {
  id: string;
  username: string;
  email?: string;
  passwordHash: string;
  provider: string;
  linkedProviders: string[];
  createdAt: string;
}

export default function ChangeUsernameScreen() {
  const { user } = useAuth();
  const { profile, updateProfile } = useUser();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [newUsername, setNewUsername] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const loadAccounts = async (): Promise<StoredAccount[]> => {
    try {
      const accountsData = await AsyncStorage.getItem(ACCOUNTS_KEY);
      return accountsData ? JSON.parse(accountsData) : [];
    } catch (error) {
      console.error('Error loading accounts:', error);
      return [];
    }
  };

  const saveAccounts = async (accounts: StoredAccount[]) => {
    try {
      await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch (error) {
      console.error('Error saving accounts:', error);
    }
  };

  const checkUsernameAvailability = async (username: string): Promise<boolean> => {
    const normalizedUsername = username.toLowerCase().trim();
    const accounts = await loadAccounts();
    return !accounts.some(acc => acc.username.toLowerCase() === normalizedUsername);
  };

  const handleUsernameChange = async () => {
    if (!user || !profile) {
      Alert.alert('Error', 'User not found');
      return;
    }

    const trimmedUsername = newUsername.trim();
    
    if (!trimmedUsername) {
      Alert.alert('Invalid Input', 'Username cannot be empty');
      return;
    }

    if (trimmedUsername.length < 3) {
      Alert.alert('Invalid Input', 'Username must be at least 3 characters');
      return;
    }

    if (trimmedUsername.length > 20) {
      Alert.alert('Invalid Input', 'Username must be less than 20 characters');
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(trimmedUsername)) {
      Alert.alert('Invalid Input', 'Username can only contain letters, numbers, and underscores');
      return;
    }

    if (trimmedUsername.toLowerCase() === profile.username?.toLowerCase()) {
      Alert.alert('Same Username', 'This is already your current username');
      return;
    }

    setIsProcessing(true);

    try {
      const isAvailable = await checkUsernameAvailability(trimmedUsername);
      
      if (!isAvailable) {
        Alert.alert('Username Taken', 'This username is already in use. Please choose another one.');
        setIsProcessing(false);
        return;
      }

      const accounts = await loadAccounts();
      const accountIndex = accounts.findIndex(acc => acc.id === user.id);
      
      if (accountIndex !== -1) {
        const oldUsername = accounts[accountIndex].username;
        accounts[accountIndex].username = trimmedUsername;
        await saveAccounts(accounts);
        
        await updateProfile({ username: trimmedUsername });
        
        console.log('✅ Username changed successfully from', oldUsername, 'to', trimmedUsername);
        
        Alert.alert(
          'Success',
          'Your username has been changed successfully!',
          [
            {
              text: 'OK',
              onPress: () => router.back(),
            },
          ]
        );
      } else {
        throw new Error('Account not found');
      }
    } catch (error) {
      console.error('Error changing username:', error);
      Alert.alert('Error', 'Failed to change username. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!user || user.isGuest) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#6366F1', '#4F46E5']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { paddingTop: insets.top + 20 }]}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <X size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Change Username</Text>
          </View>
        </LinearGradient>
        <View style={styles.errorContainer}>
          <AlertCircle size={48} color="#EF4444" />
          <Text style={styles.errorText}>This feature is only available for registered accounts</Text>
          <TouchableOpacity style={styles.backButtonSecondary} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={['#6366F1', '#4F46E5']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 20 }]}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <X size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Change Username</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.infoCard}>
          <User size={24} color="#6366F1" />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Current Username</Text>
            <Text style={styles.currentUsername}>{profile?.username || 'Not set'}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>New Username</Text>
          <TextInput
            style={styles.input}
            value={newUsername}
            onChangeText={setNewUsername}
            placeholder="Enter new username"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={20}
          />
          <Text style={styles.hint}>
            Username must be 3-20 characters and can only contain letters, numbers, and underscores
          </Text>
        </View>

        <View style={styles.warningCard}>
          <AlertCircle size={20} color="#F59E0B" />
          <Text style={styles.warningText}>
            Your username will be updated immediately. This change is permanent.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.submitButton, isProcessing && styles.submitButtonDisabled]}
          onPress={handleUsernameChange}
          disabled={isProcessing}
        >
          <LinearGradient
            colors={isProcessing ? ['#9CA3AF', '#6B7280'] : ['#10B981', '#059669']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.submitGradient}
          >
            <Check size={20} color="#FFFFFF" />
            <Text style={styles.submitButtonText}>
              {isProcessing ? 'Processing...' : 'Change Username'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => router.back()}
          disabled={isProcessing}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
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
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#FFFFFF',
    flex: 1,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 24,
    gap: 24,
  },
  infoCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 2,
    borderColor: '#BFDBFE',
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  currentUsername: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#1F2937',
  },
  section: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  hint: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  warningCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: '#92400E',
    lineHeight: 20,
  },
  submitButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    gap: 8,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  cancelButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  backButtonSecondary: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
});
