import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { AlertCircle, CheckCircle, RefreshCw, AlertTriangle } from 'lucide-react-native';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserDataManager } from '@/utils/userDataManager';
import { PersistenceManager } from '@/utils/persistenceManager';

interface DataRecoveryScreenProps {
  userId: string;
  username: string;
  onComplete: () => void;
  onNeedsReOnboarding: () => void;
}

export function DataRecoveryScreen({ userId, username, onComplete, onNeedsReOnboarding }: DataRecoveryScreenProps) {
  const insets = useSafeAreaInsets();
  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryResult, setRecoveryResult] = useState<{
    success: boolean;
    recovered: string[];
    failed: string[];
    message: string;
  } | null>(null);
  const [integrityCheck, setIntegrityCheck] = useState<{
    isValid: boolean;
    hasProfile: boolean;
    hasOnboardingFlag: boolean;
    missingData: string[];
    corruptedData: string[];
  } | null>(null);

  useEffect(() => {
    checkDataIntegrity();
  }, []);

  const checkDataIntegrity = async () => {
    const check = await UserDataManager.verifyUserDataIntegrity(userId);
    setIntegrityCheck(check);
  };

  const attemptRecovery = async () => {
    setIsRecovering(true);
    try {
      const result = await UserDataManager.recoverUserData(userId);
      setRecoveryResult(result);
      
      if (result.success && result.recovered.includes('user_profile')) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        onComplete();
      } else {
        console.log('Recovery incomplete, user needs to redo onboarding');
      }
    } catch (error) {
      console.error('Recovery failed:', error);
      setRecoveryResult({
        success: false,
        recovered: [],
        failed: ['All data types'],
        message: 'Recovery failed. You will need to redo onboarding.',
      });
    } finally {
      setIsRecovering(false);
    }
  };

  const handleRedoOnboarding = async () => {
    await AsyncStorage.removeItem(`@fitness_onboarding_completed_${userId}`);
    await AsyncStorage.setItem('@fitness_onboarding_restart_message',
      'Your data could not be recovered. Please redo onboarding to set up your profile again.'
    );
    onNeedsReOnboarding();
  };

  const renderIntegrityStatus = () => {
    if (!integrityCheck) {
      return (
        <View style={styles.checkingContainer}>
          <ActivityIndicator size="large" color="#8B5CF6" />
          <Text style={styles.checkingText}>Checking your data...</Text>
        </View>
      );
    }

    return (
      <View style={styles.statusContainer}>
        <View style={styles.statusHeader}>
          <AlertTriangle size={40} color="#F59E0B" />
          <Text style={styles.statusTitle}>Data Integrity Issue Detected</Text>
        </View>

        <View style={styles.statusDetails}>
          <StatusItem
            label="User Profile"
            status={integrityCheck.hasProfile ? 'found' : 'missing'}
          />
          <StatusItem
            label="Onboarding Completion"
            status={integrityCheck.hasOnboardingFlag ? 'complete' : 'incomplete'}
          />
          
          {integrityCheck.missingData.length > 0 && (
            <View style={styles.issueSection}>
              <Text style={styles.issueSectionTitle}>Missing Data:</Text>
              {integrityCheck.missingData.map((item, index) => (
                <Text key={index} style={styles.issueItem}>• {item}</Text>
              ))}
            </View>
          )}
          
          {integrityCheck.corruptedData.length > 0 && (
            <View style={styles.issueSection}>
              <Text style={styles.issueSectionTitle}>Corrupted Data:</Text>
              {integrityCheck.corruptedData.map((item, index) => (
                <Text key={index} style={styles.issueItem}>• {item}</Text>
              ))}
            </View>
          )}
        </View>

        <Text style={styles.explanationText}>
          We detected issues with your saved data. We can attempt to recover from backups, or you can start fresh.
        </Text>

        {!recoveryResult && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.primaryButton, isRecovering && styles.buttonDisabled]}
              onPress={attemptRecovery}
              disabled={isRecovering}
            >
              {isRecovering ? (
                <>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                  <Text style={styles.primaryButtonText}>Recovering...</Text>
                </>
              ) : (
                <>
                  <RefreshCw size={20} color="#FFFFFF" />
                  <Text style={styles.primaryButtonText}>Attempt Recovery</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={handleRedoOnboarding}
              disabled={isRecovering}
            >
              <Text style={styles.secondaryButtonText}>Start Fresh</Text>
            </TouchableOpacity>
          </View>
        )}

        {recoveryResult && (
          <View style={styles.resultContainer}>
            <View style={[
              styles.resultHeader,
              recoveryResult.success ? styles.resultSuccess : styles.resultFailure
            ]}>
              {recoveryResult.success ? (
                <CheckCircle size={32} color="#10B981" />
              ) : (
                <AlertCircle size={32} color="#EF4444" />
              )}
              <Text style={styles.resultTitle}>
                {recoveryResult.success ? 'Recovery Successful!' : 'Recovery Failed'}
              </Text>
            </View>

            <Text style={styles.resultMessage}>{recoveryResult.message}</Text>

            {recoveryResult.recovered.length > 0 && (
              <View style={styles.resultSection}>
                <Text style={styles.resultSectionTitle}>Recovered:</Text>
                {recoveryResult.recovered.map((item, index) => (
                  <Text key={index} style={styles.resultItem}>✓ {item}</Text>
                ))}
              </View>
            )}

            {recoveryResult.failed.length > 0 && (
              <View style={styles.resultSection}>
                <Text style={styles.resultSectionTitle}>Could Not Recover:</Text>
                {recoveryResult.failed.map((item, index) => (
                  <Text key={index} style={styles.resultItemFailed}>✗ {item}</Text>
                ))}
              </View>
            )}

            {!recoveryResult.success && (
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleRedoOnboarding}
              >
                <Text style={styles.primaryButtonText}>Proceed to Onboarding</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <LinearGradient
      colors={['#8B5CF6', '#3B82F6']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + 20,
            paddingBottom: insets.bottom + 20,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.welcomeBack}>Welcome back, {username}!</Text>
        </View>

        {renderIntegrityStatus()}
      </ScrollView>
    </LinearGradient>
  );
}

function StatusItem({ label, status }: { label: string; status: 'found' | 'missing' | 'complete' | 'incomplete' }) {
  const isPositive = status === 'found' || status === 'complete';
  
  return (
    <View style={styles.statusItem}>
      {isPositive ? (
        <CheckCircle size={20} color="#10B981" />
      ) : (
        <AlertCircle size={20} color="#EF4444" />
      )}
      <Text style={styles.statusItemLabel}>{label}</Text>
      <Text style={[
        styles.statusItemValue,
        isPositive ? styles.statusPositive : styles.statusNegative
      ]}>
        {status}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  header: {
    marginBottom: 32,
  },
  welcomeBack: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  checkingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    gap: 16,
  },
  checkingText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600' as const,
  },
  statusContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 24,
    gap: 20,
  },
  statusHeader: {
    alignItems: 'center',
    gap: 12,
  },
  statusTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#1F2937',
    textAlign: 'center',
  },
  statusDetails: {
    gap: 12,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  statusItemLabel: {
    flex: 1,
    fontSize: 15,
    color: '#374151',
    fontWeight: '600' as const,
  },
  statusItemValue: {
    fontSize: 14,
    fontWeight: '700' as const,
    textTransform: 'capitalize',
  },
  statusPositive: {
    color: '#10B981',
  },
  statusNegative: {
    color: '#EF4444',
  },
  issueSection: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
  },
  issueSectionTitle: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#92400E',
    marginBottom: 8,
  },
  issueItem: {
    fontSize: 13,
    color: '#78350F',
    marginBottom: 4,
  },
  explanationText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  actionButtons: {
    gap: 12,
    marginTop: 8,
  },
  primaryButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  secondaryButton: {
    backgroundColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#374151',
  },
  resultContainer: {
    gap: 16,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
  },
  resultSuccess: {
    backgroundColor: '#D1FAE5',
  },
  resultFailure: {
    backgroundColor: '#FEE2E2',
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1F2937',
  },
  resultMessage: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
  },
  resultSection: {
    padding: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  resultSectionTitle: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#1F2937',
    marginBottom: 8,
  },
  resultItem: {
    fontSize: 13,
    color: '#10B981',
    marginBottom: 4,
  },
  resultItemFailed: {
    fontSize: 13,
    color: '#EF4444',
    marginBottom: 4,
  },
});
