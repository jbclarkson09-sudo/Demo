import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Platform } from 'react-native';
import { AlertCircle, RefreshCw, LogOut } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { generateHealthReport, attemptAutoRepair, type StorageHealthReport } from '@/utils/storageIntegrityCheck';
import { useRouter } from 'expo-router';

export function DataCorruptionAlert() {
  const [healthReport, setHealthReport] = useState<StorageHealthReport | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isRepairing, setIsRepairing] = useState(false);
  const { user, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    checkDataHealth();
  }, [user]);

  const checkDataHealth = async () => {
    if (!user) return;
    
    const report = await generateHealthReport(user.id);
    
    if (report.status === 'corrupted' && report.requiresAction) {
      setHealthReport(report);
      setIsVisible(true);
    }
  };

  const handleRepair = async () => {
    if (!healthReport) return;
    
    setIsRepairing(true);
    
    const success = await attemptAutoRepair(healthReport.details.corruptedKeys);
    
    if (success) {
      setIsVisible(false);
      setHealthReport(null);
    } else {
      alert('Unable to repair data automatically. Please log out and log back in.');
    }
    
    setIsRepairing(false);
  };

  const handleLogout = async () => {
    setIsVisible(false);
    await signOut();
    router.replace('/welcome');
  };

  if (!isVisible || !healthReport) return null;

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={styles.alertContainer}>
          <View style={styles.iconContainer}>
            <AlertCircle size={48} color="#FF3B30" />
          </View>
          
          <Text style={styles.title}>Data Integrity Issue</Text>
          
          <Text style={styles.message}>
            {healthReport.message}
          </Text>
          
          <View style={styles.detailsContainer}>
            {healthReport.details.errors.length > 0 && (
              <View style={styles.detailSection}>
                <Text style={styles.detailTitle}>Errors:</Text>
                {healthReport.details.errors.map((error, index) => (
                  <Text key={index} style={styles.detailText}>• {error}</Text>
                ))}
              </View>
            )}
            
            {healthReport.details.warnings.length > 0 && (
              <View style={styles.detailSection}>
                <Text style={styles.detailTitle}>Warnings:</Text>
                {healthReport.details.warnings.map((warning, index) => (
                  <Text key={index} style={styles.detailText}>• {warning}</Text>
                ))}
              </View>
            )}
          </View>
          
          <View style={styles.buttonContainer}>
            {healthReport.actionType === 'repair' && (
              <TouchableOpacity
                style={[styles.button, styles.repairButton]}
                onPress={handleRepair}
                disabled={isRepairing}
              >
                <RefreshCw size={20} color="#FFF" />
                <Text style={styles.buttonText}>
                  {isRepairing ? 'Repairing...' : 'Auto-Repair'}
                </Text>
              </TouchableOpacity>
            )}
            
            {healthReport.actionType === 'logout' && (
              <TouchableOpacity
                style={[styles.button, styles.logoutButton]}
                onPress={handleLogout}
              >
                <LogOut size={20} color="#FFF" />
                <Text style={styles.buttonText}>Log Out</Text>
              </TouchableOpacity>
            )}
          </View>
          
          <Text style={styles.timestamp}>
            Detected: {new Date(healthReport.details.timestamp).toLocaleString()}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  alertContainer: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)',
      },
    }),
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#000',
    textAlign: 'center',
    marginBottom: 12,
  },
  message: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  detailsContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  detailSection: {
    marginBottom: 12,
  },
  detailTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#000',
    marginBottom: 6,
  },
  detailText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
    lineHeight: 18,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  repairButton: {
    backgroundColor: '#007AFF',
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFF',
  },
  timestamp: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});
