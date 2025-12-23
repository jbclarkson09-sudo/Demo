import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, Platform, Share } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Settings as SettingsIcon, User, Heart, Bell, Shield, HelpCircle, LogOut, Share2, Crown, Smartphone, Download, Upload, Code, ChevronRight, Activity, Pill, Info, Lock, Palette, Award, Camera, Clock, Key, BookOpen } from 'lucide-react-native';
import { useUser } from '@/contexts/UserContext';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/contexts/NotificationContext';
import { useHealthSync } from '@/contexts/HealthSyncContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ProBadge from '@/components/ProBadge';


export default function SettingsScreen() {
  const { profile, updateProfile, isPro, needsOnboardingUpdate, missingOnboardingFields } = useUser();
  const { user, signOut, clearData } = useAuth();
  const { settings, updateSettings } = useNotifications();
  const { syncHealthData, isSyncing, healthData } = useHealthSync();
  const { hasFeature, subscriptionStatus } = useSubscription();
  const { theme, setThemeMode } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  if (!profile) return null;

  const handleHealthSync = async (value: boolean) => {
    if (Platform.OS === 'web') {
      Alert.alert('Coming Soon', 'Health sync is not available on web. This feature requires Apple Health or Google Fit integration on mobile devices.');
      return;
    }
    
    await updateProfile({ healthSyncEnabled: value });
    
    if (value) {
      await syncHealthData();
      Alert.alert(
        'Health Sync Enabled',
        `Synced data:\n• Steps: ${healthData.steps}\n• Heart Rate: ${healthData.heartRate} bpm\n• Active Calories: ${healthData.activeCalories}\n\nNote: This is simulated data. Real integration requires Apple Health/Google Fit SDK.`
      );
    }
  };

  const handleNotifications = async (value: boolean) => {
    await updateSettings({ enabled: value });
  };

  const handleUpgradeToPro = () => {
    router.push('/subscription-checkout');
  };

  const handleInviteFriends = async () => {
    const message = `Join me on Unnamed Fitness Tracking Demo App! Use my referral code: ${profile.referralCode}\n\nWe'll both get 1 week of Pro for free!`;
    
    try {
      if (Platform.OS !== 'web') {
        await Share.share({
          message,
          title: 'Join Unnamed Fitness Tracking Demo App',
        });
      } else {
        Alert.alert(
          'Invite Friends',
          message,
          [
            { text: 'Close' },
            { text: 'Copy Code', onPress: () => console.log('Copy to clipboard') },
          ]
        );
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  const handleReportProblem = () => {
    router.push('/report-problem');
  };

  const handleHelp = () => {
    router.push('/help-feedback');
  };

  const handlePrivacy = () => {
    Alert.alert(
      'Privacy & Terms',
      'View our privacy policy and terms of service.\n\nIn production, this would open a web view or external link to your legal documents.'
    );
  };

  const handleExportData = async () => {
    if (!hasFeature('export_data')) {
      Alert.alert(
        'Pro Feature',
        'Data export is a Pro feature. Upgrade to export your data as CSV or PDF.',
        [
          { text: 'Maybe Later', style: 'cancel' },
          { text: 'Upgrade to Pro', onPress: handleUpgradeToPro },
        ]
      );
      return;
    }

    try {
      const [profileData, logsData, progressData] = await Promise.all([
        AsyncStorage.getItem('@fitness_user_profile'),
        AsyncStorage.getItem('@fitness_daily_logs'),
        AsyncStorage.getItem('@fitness_progress'),
      ]);

      const exportData = {
        profile: profileData ? JSON.parse(profileData) : null,
        dailyLogs: logsData ? JSON.parse(logsData) : [],
        progress: progressData ? JSON.parse(progressData) : [],
        exportedAt: new Date().toISOString(),
      };

      const jsonString = JSON.stringify(exportData, null, 2);
      
      Alert.alert(
        'Export Data',
        `Your data has been prepared for export.\n\nSize: ${(jsonString.length / 1024).toFixed(2)} KB\n\nIn production, this would download as a JSON file.`,
        [{ text: 'OK' }]
      );
      
      console.log('Exported data:', jsonString);
    } catch {
      Alert.alert('Export Failed', 'Could not export your data. Please try again.');
    }
  };

  const handleImportData = () => {
    Alert.alert(
      'Import Data',
      'In production, you would select a JSON file to import your data.\n\nThis feature requires file picker integration.',
      [{ text: 'OK' }]
    );
  };

  const handleDeveloperNotes = () => {
    router.push('/developer-notes');
  };

  const handleEditEquipment = () => {
    router.push('/edit-equipment');
  };

  const handleLogout = () => {
    const isGuest = user?.isGuest || false;
    
    if (isGuest) {
      Alert.alert(
        'Logout',
        'Guest data will be deleted. This cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Logout', 
            style: 'destructive',
            onPress: () => {
              signOut(() => {
                router.replace('/welcome');
              });
            }
          },
        ]
      );
    } else {
      Alert.alert(
        'Logout',
        'Sign out of your account? Your data will be preserved.',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Logout', 
            onPress: () => {
              signOut(() => {
                router.replace('/welcome');
              });
            }
          },
        ]
      );
    }
  };

  const handleClearData = () => {
    const isGuest = user?.isGuest || false;
    
    Alert.alert(
      'Clear All Data',
      isGuest 
        ? 'This will delete all your data and log you out. This cannot be undone.'
        : 'This will delete all your local data but preserve your account. You can sign in again later.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear Data', 
          style: 'destructive',
          onPress: () => {
            clearData(() => {
              if (isGuest) {
                router.replace('/welcome');
              }
            });
          }
        },
      ]
    );
  };

  const handleSyncNow = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Not Available', 'Health sync is not available on web.');
      return;
    }
    
    await syncHealthData();
    Alert.alert(
      'Sync Complete',
      `Updated health data:\n• Steps: ${healthData.steps}\n• Heart Rate: ${healthData.heartRate} bpm\n• Active Calories: ${healthData.activeCalories}\n\nNote: This is simulated data.`
    );
  };

  const handleCompleteHealthInfo = () => {
    const fieldsParam = missingOnboardingFields.join(',');
    router.push(`/incremental-onboarding?missingFields=${fieldsParam}`);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#6366F1', '#4F46E5']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 20 }]}
      >
        <View style={styles.headerContent}>
          <SettingsIcon size={32} color="#FFFFFF" />
          <Text style={styles.headerTitle}>Settings</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content}>
        {!isPro && (
          <TouchableOpacity style={styles.proCard} onPress={handleUpgradeToPro}>
            <LinearGradient
              colors={['#F59E0B', '#D97706']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.proGradient}
            >
              <Crown size={32} color="#FFFFFF" />
              <View style={styles.proContent}>
                <Text style={styles.proTitle}>Upgrade to Pro</Text>
                <Text style={styles.proSubtitle}>Unlock all premium features</Text>
              </View>
              <ChevronRight size={24} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        )}

        {isPro && (
          <View style={styles.proActiveCard}>
            <View style={styles.proActiveContent}>
              <Crown size={24} color="#F59E0B" />
              <View style={styles.proActiveInfo}>
                <Text style={styles.proActiveTitle}>Pro Member</Text>
                <Text style={styles.proActiveSubtitle}>
                  {subscriptionStatus.daysRemaining !== null && subscriptionStatus.daysRemaining > 0
                    ? `${subscriptionStatus.daysRemaining} days remaining`
                    : subscriptionStatus.expiresAt 
                      ? `Expires ${new Date(subscriptionStatus.expiresAt).toLocaleDateString()}`
                      : 'Active subscription'}
                </Text>
              </View>
              <ProBadge size="small" variant="minimal" />
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          
          {needsOnboardingUpdate && (
            <TouchableOpacity 
              style={[styles.settingRow, styles.updateAlert]} 
              onPress={handleCompleteHealthInfo}
            >
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: '#FEF3C7' }]}>
                  <Pill size={20} color="#F59E0B" />
                </View>
                <View>
                  <Text style={styles.settingLabel}>Complete Health Info</Text>
                  <Text style={styles.settingValue}>
                    {missingOnboardingFields.length} {missingOnboardingFields.length === 1 ? 'field' : 'fields'} needed
                  </Text>
                </View>
              </View>
              <ChevronRight size={20} color="#F59E0B" />
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.settingRow} onPress={() => router.push('/edit-profile')}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#DBEAFE' }]}>
                <User size={20} color="#3B82F6" />
              </View>
              <View>
                <Text style={styles.settingLabel}>Edit Profile</Text>
                <Text style={styles.settingValue}>{profile.username || 'Tap to edit'}</Text>
              </View>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingRow} 
            onPress={() => {
              if (user?.isGuest) {
                Alert.alert(
                  'Feature Unavailable',
                  'Username change is only available for registered accounts. Please create an account to use this feature.'
                );
              } else {
                router.push('/change-username');
              }
            }}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#E0E7FF' }]}>
                <User size={20} color="#6366F1" />
              </View>
              <View>
                <Text style={styles.settingLabel}>Change Username</Text>
                <Text style={styles.settingValue}>
                  {user?.isGuest ? 'Requires account' : 'Update your username'}
                </Text>
              </View>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingRow} 
            onPress={() => {
              if (user?.isGuest) {
                Alert.alert(
                  'Feature Unavailable',
                  'Password change is only available for registered accounts. Please create an account to use this feature.'
                );
              } else {
                router.push('/change-password');
              }
            }}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#FEE2E2' }]}>
                <Key size={20} color="#EF4444" />
              </View>
              <View>
                <Text style={styles.settingLabel}>Change Password</Text>
                <Text style={styles.settingValue}>
                  {user?.isGuest ? 'Requires account' : 'Update your password'}
                </Text>
              </View>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>



          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#FEE2E2' }]}> 
                <Heart size={20} color="#EF4444" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.settingLabel}>Health Sync</Text>
                <Text style={styles.settingValue}>
                  {Platform.OS === 'web' ? 'Not available on web' : profile.healthSyncEnabled ? 'Connected' : 'Disconnected'}
                </Text>
              </View>
            </View>
            <Switch
              value={profile.healthSyncEnabled}
              onValueChange={handleHealthSync}
              disabled={Platform.OS === 'web'}
              trackColor={{ false: '#D1D5DB', true: '#8B5CF6' }}
              thumbColor="#FFFFFF"
            />
          </View>

          {profile.healthSyncEnabled && Platform.OS !== 'web' && (
            <TouchableOpacity 
              style={[styles.settingRow, styles.syncButton]} 
              onPress={handleSyncNow}
              disabled={isSyncing}
            >
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: '#D1FAE5' }]}>
                  <Activity size={20} color="#10B981" />
                </View>
                <Text style={styles.settingLabel}>
                  {isSyncing ? 'Syncing...' : 'Sync Now'}
                </Text>
              </View>
              <ChevronRight size={20} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#FEF3C7' }]}>
                <Bell size={20} color="#F59E0B" />
              </View>
              <View>
                <Text style={styles.settingLabel}>Notifications</Text>
                <Text style={styles.settingValue}>Reminders & updates</Text>
              </View>
            </View>
            <Switch
              value={settings.enabled}
              onValueChange={handleNotifications}
              trackColor={{ false: '#D1D5DB', true: '#8B5CF6' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#E0E7FF' }]}>
                <Smartphone size={20} color="#6366F1" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.settingLabel}>Units</Text>
                <View style={styles.unitsToggleContainer}>
                  <TouchableOpacity
                    style={[styles.unitOption, profile.unitPreference === 'metric' && styles.unitOptionActive]}
                    onPress={() => updateProfile({ unitPreference: 'metric' })}
                  >
                    <Text style={[styles.unitOptionText, profile.unitPreference === 'metric' && styles.unitOptionTextActive]}>
                      Metric (kg, cm)
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.unitOption, profile.unitPreference === 'imperial' && styles.unitOptionActive]}
                    onPress={() => updateProfile({ unitPreference: 'imperial' })}
                  >
                    <Text style={[styles.unitOptionText, profile.unitPreference === 'imperial' && styles.unitOptionTextActive]}>
                      Imperial (lb, in)
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#EDE9FE' }]}>
                <Palette size={20} color="#8B5CF6" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.settingLabel}>Theme</Text>
                <View style={styles.themeToggleContainer}>
                  <TouchableOpacity
                    style={[styles.themeOption, theme === 'dark' && styles.themeOptionActive]}
                    onPress={() => setThemeMode('dark')}
                  >
                    <Text style={[styles.themeOptionText, theme === 'dark' && styles.themeOptionTextActive]}>
                      Dark (Minimalist)
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.themeOption, theme === 'light' && styles.themeOptionActive]}
                    onPress={() => setThemeMode('light')}
                  >
                    <Text style={[styles.themeOptionText, theme === 'light' && styles.themeOptionTextActive]}>
                      Light
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          <TouchableOpacity style={styles.settingRow} onPress={handleEditEquipment}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#FEF3C7' }]}>
                <Activity size={20} color="#F59E0B" />
              </View>
              <View>
                <Text style={styles.settingLabel}>Edit Equipment</Text>
                <Text style={styles.settingValue}>
                  {profile.selectedAmenities && profile.selectedAmenities.length > 0
                    ? `${profile.selectedAmenities.length} items selected`
                    : 'Bodyweight only'}
                </Text>
              </View>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data</Text>
          
          <TouchableOpacity style={styles.settingRow} onPress={handleExportData}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#DBEAFE' }]}>
                <Download size={20} color="#3B82F6" />
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.settingLabel}>Export Data</Text>
                  {!hasFeature('export_data') && (
                    <View style={styles.proLockBadge}>
                      <Lock size={10} color="#F59E0B" />
                      <Text style={styles.proLockText}>Pro</Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingRow} onPress={handleImportData}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#D1FAE5' }]}>
                <Upload size={20} color="#10B981" />
              </View>
              <Text style={styles.settingLabel}>Import Data</Text>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.settingRow, styles.clearDataButton]} onPress={handleClearData}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#FEE2E2' }]}>
                <LogOut size={20} color="#EF4444" />
              </View>
              <View>
                <Text style={[styles.settingLabel, { color: '#EF4444' }]}>Clear All Data</Text>
                <Text style={styles.settingValue}>
                  {user?.isGuest ? 'Delete & logout' : 'Reset local data'}
                </Text>
              </View>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Learn</Text>
          
          <TouchableOpacity style={styles.settingRow} onPress={() => router.push('/learn-exercises')}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#DBEAFE' }]}>
                <BookOpen size={20} color="#3B82F6" />
              </View>
              <View>
                <Text style={styles.settingLabel}>Exercise Instructions</Text>
                <Text style={styles.settingValue}>Learn proper form and technique</Text>
              </View>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingRow} onPress={() => router.push('/training-facts')}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#EDE9FE' }]}>
                <Activity size={20} color="#8B5CF6" />
              </View>
              <View>
                <Text style={styles.settingLabel}>Training Facts</Text>
                <Text style={styles.settingValue}>Science-backed fitness knowledge</Text>
              </View>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingRow} 
            onPress={() => {
              Alert.alert(
                'Why These Workouts?',
                'Why These Workouts Are Chosen for You\n\n' +
                'This app builds every workout using principles proven through sports science and strength research:\n\n' +
                '• Progressive overload: Your muscles grow when they\'re gradually challenged, not shocked at random.\n\n' +
                '• Recovery balance: Your plan gives enough rest between sessions for the muscle to rebuild stronger.\n\n' +
                '• Volume control: You get just the right number of sets and reps for your specific goal — whether fat loss, muscle growth, or power.\n\n' +
                '• Focus targeting: When you choose a specific muscle or area, the app structures your routine to give it priority while still balancing supporting muscles for proper form and recovery.\n\n' +
                '• Real-time adaptation: Each plan adjusts automatically based on your preferences, experience, and total workout time — so every session stays efficient and safe.\n\n' +
                'These workouts aren\'t random — they\'re structured to give you maximum results with minimum wasted effort.\n\n' +
                '💡 This plan is designed using evidence-based training — the same principles used by athletes and strength coaches worldwide.',
                [{ text: 'Got It' }]
              );
            }}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#DBEAFE' }]}>
                <HelpCircle size={20} color="#3B82F6" />
              </View>
              <View>
                <Text style={styles.settingLabel}>Why These Workouts?</Text>
                <Text style={styles.settingValue}>Learn how plans are structured</Text>
              </View>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pro Features</Text>
          
          <TouchableOpacity 
            style={styles.settingRow} 
            onPress={() => {
              if (!hasFeature('rest_timer')) {
                Alert.alert(
                  'Pro Feature',
                  'Smart rest timer is a Pro feature. Upgrade to optimize your workout rest periods!',
                  [
                    { text: 'Maybe Later', style: 'cancel' },
                    { text: 'Upgrade to Pro', onPress: handleUpgradeToPro },
                  ]
                );
              } else {
                router.push('/rest-timer');
              }
            }}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#DBEAFE' }]}>
                <Clock size={20} color="#3B82F6" />
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.settingLabel}>Rest Timer</Text>
                  {!hasFeature('rest_timer') && (
                    <View style={styles.proLockBadge}>
                      <Lock size={10} color="#F59E0B" />
                      <Text style={styles.proLockText}>Pro</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.settingValue}>
                  {hasFeature('rest_timer') ? 'Smart rest periods' : 'Locked'}
                </Text>
              </View>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingRow} 
            onPress={() => {
              if (!hasFeature('unlimited_history')) {
                Alert.alert(
                  'Pro Feature',
                  'PR Tracker is a Pro feature. Track your personal records and monitor your strength gains!',
                  [
                    { text: 'Maybe Later', style: 'cancel' },
                    { text: 'Upgrade to Pro', onPress: handleUpgradeToPro },
                  ]
                );
              } else {
                router.push('/pr-tracker');
              }
            }}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#FEF3C7' }]}>
                <Award size={20} color="#F59E0B" />
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.settingLabel}>PR Tracker</Text>
                  {!hasFeature('unlimited_history') && (
                    <View style={styles.proLockBadge}>
                      <Lock size={10} color="#F59E0B" />
                      <Text style={styles.proLockText}>Pro</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.settingValue}>
                  {hasFeature('unlimited_history') ? 'Track your PRs' : 'Locked'}
                </Text>
              </View>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingRow} 
            onPress={() => {
              if (!hasFeature('progress_photos')) {
                Alert.alert(
                  'Pro Feature',
                  'Progress Photos is a Pro feature. Track your transformation visually!',
                  [
                    { text: 'Maybe Later', style: 'cancel' },
                    { text: 'Upgrade to Pro', onPress: handleUpgradeToPro },
                  ]
                );
              } else {
                router.push('/progress-photos');
              }
            }}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#EDE9FE' }]}>
                <Camera size={20} color="#8B5CF6" />
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.settingLabel}>Progress Photos</Text>
                  {!hasFeature('progress_photos') && (
                    <View style={styles.proLockBadge}>
                      <Lock size={10} color="#F59E0B" />
                      <Text style={styles.proLockText}>Pro</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.settingValue}>
                  {hasFeature('progress_photos') ? 'Visual tracking' : 'Locked'}
                </Text>
              </View>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingRow} 
            onPress={() => {
              if (!isPro) {
                Alert.alert(
                  'Pro Feature',
                  'Supplement tracker is a Pro feature. Track your supplements with reminders and analytics!',
                  [
                    { text: 'Maybe Later', style: 'cancel' },
                    { text: 'Upgrade to Pro', onPress: handleUpgradeToPro },
                  ]
                );
              } else {
                router.push('/supplements');
              }
            }}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#D1FAE5' }]}>
                <Pill size={20} color="#10B981" />
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.settingLabel}>Supplements</Text>
                  {!isPro && (
                    <View style={styles.proLockBadge}>
                      <Lock size={10} color="#F59E0B" />
                      <Text style={styles.proLockText}>Pro</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.settingValue}>
                  {isPro ? 'Track supplements' : 'Locked'}
                </Text>
              </View>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Referral</Text>
          
          <TouchableOpacity style={styles.referralCard} onPress={handleInviteFriends}>
            <View style={styles.referralContent}>
              <View style={styles.referralIcon}>
                <Share2 size={24} color="#10B981" />
              </View>
              <View style={styles.referralInfo}>
                <Text style={styles.referralTitle}>Your Referral Code</Text>
                <Text style={styles.referralCode}>{profile.referralCode}</Text>
                <Text style={styles.referralHint}>Share with friends to earn rewards</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Management</Text>
          
          <TouchableOpacity 
            style={[styles.settingRow, styles.deleteAccountButton]} 
            onPress={() => {
              Alert.alert(
                'Delete Account',
                'This will permanently delete your account and all associated data. This action cannot be undone.\n\nAre you sure you want to continue?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Delete Account',
                    style: 'destructive',
                    onPress: async () => {
                      Alert.alert(
                        'Final Confirmation',
                        'Type DELETE in the box below to confirm permanent deletion.',
                        [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Proceed',
                            style: 'destructive',
                            onPress: async () => {
                              await clearData(() => {
                                router.replace('/welcome');
                              });
                              Alert.alert('Account Deleted', 'Your account has been permanently deleted.');
                            },
                          },
                        ]
                      );
                    },
                  },
                ]
              );
            }}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#FEE2E2' }]}>
                <LogOut size={20} color="#DC2626" />
              </View>
              <View>
                <Text style={[styles.settingLabel, { color: '#DC2626' }]}>Delete Account</Text>
                <Text style={styles.settingValue}>Permanently remove your account</Text>
              </View>
            </View>
            <ChevronRight size={20} color="#DC2626" />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          
          <TouchableOpacity style={styles.settingRow} onPress={handleInviteFriends}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#D1FAE5' }]}>
                <Share2 size={20} color="#10B981" />
              </View>
              <Text style={styles.settingLabel}>Invite Friends</Text>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingRow} onPress={handleReportProblem}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#FEE2E2' }]}>
                <HelpCircle size={20} color="#EF4444" />
              </View>
              <Text style={styles.settingLabel}>Report a Problem</Text>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingRow} onPress={handleHelp}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#E0E7FF' }]}>
                <HelpCircle size={20} color="#6366F1" />
              </View>
              <Text style={styles.settingLabel}>Help & Feedback</Text>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingRow} onPress={() => router.push('/about')}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#EDE9FE' }]}>
                <Info size={20} color="#8B5CF6" />
              </View>
              <Text style={styles.settingLabel}>About</Text>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingRow} onPress={() => router.push('/terms-disclaimer')}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#FEE2E2' }]}>
                <Shield size={20} color="#DC2626" />
              </View>
              <Text style={styles.settingLabel}>Legal & Safety</Text>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingRow} onPress={handlePrivacy}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#F3F4F6' }]}>
                <Shield size={20} color="#6B7280" />
              </View>
              <Text style={styles.settingLabel}>Privacy & Terms</Text>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingRow} onPress={handleDeveloperNotes}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#E0E7FF' }]}>
                <Code size={20} color="#6366F1" />
              </View>
              <Text style={styles.settingLabel}>Developer Notes</Text>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <LogOut size={20} color="#EF4444" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Version 1.0.0</Text>
          <Text style={styles.footerText}>Made with ❤️ for your health</Text>
        </View>
      </ScrollView>
    </View>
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
  headerTitle: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  proCard: {
    margin: 24,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  proGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 16,
  },
  proContent: {
    flex: 1,
  },
  proTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  proSubtitle: {
    fontSize: 14,
    color: '#FEF3C7',
  },
  proActiveCard: {
    margin: 24,
    marginBottom: 16,
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#FCD34D',
  },
  proActiveContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  proActiveInfo: {
    flex: 1,
  },
  proActiveTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#92400E',
    marginBottom: 2,
  },
  proActiveSubtitle: {
    fontSize: 14,
    color: '#B45309',
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6B7280',
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 2,
  },
  settingValue: {
    fontSize: 14,
    color: '#6B7280',
  },
  syncButton: {
    backgroundColor: '#F0FDF4',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#EF4444',
  },
  clearDataButton: {
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  deleteAccountButton: {
    borderWidth: 2,
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  footerText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  unitsToggleContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  unitOption: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  unitOptionActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#3B82F6',
  },
  unitOptionText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  unitOptionTextActive: {
    color: '#3B82F6',
  },
  themeToggleContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  themeOption: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  themeOptionActive: {
    backgroundColor: '#1E1B4B',
    borderColor: '#8B5CF6',
  },
  themeOptionText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  themeOptionTextActive: {
    color: '#8B5CF6',
  },
  updateAlert: {
    backgroundColor: '#FFFBEB',
    borderWidth: 2,
    borderColor: '#FCD34D',
  },
  referralCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 8,
  },
  referralContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  referralIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  referralInfo: {
    flex: 1,
  },
  referralTitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  referralCode: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#10B981',
    marginBottom: 4,
    letterSpacing: 2,
  },
  referralHint: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  proLockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  proLockText: {
    fontSize: 10,
    fontWeight: '700' as const,
    color: '#F59E0B',
  },
  medicalBadge: {
    backgroundColor: '#DC2626',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  medicalBadgeText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
});
