import { View, Text, StyleSheet, TouchableOpacity, Animated, ScrollView, Switch } from 'react-native';
import { Stack } from 'expo-router';
import { Clock, Play, Pause, RotateCcw, Volume2, VolumeX, Plus, Minus } from 'lucide-react-native';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { useState, useEffect, useRef, useCallback } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import LockedFeature from '@/components/LockedFeature';
import ProBadge from '@/components/ProBadge';
import AsyncStorage from '@react-native-async-storage/async-storage';

const REST_TIMER_SETTINGS_KEY = '@fitness_rest_timer_settings';

interface RestTimerSettings {
  soundEnabled: boolean;
  autoStart: boolean;
  vibrationEnabled: boolean;
}

export default function RestTimerScreen() {
  const { isPro } = useSubscription();
  const [selectedTime, setSelectedTime] = useState(90);
  const [timeLeft, setTimeLeft] = useState(90);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressAnim = useRef(new Animated.Value(1)).current;
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [autoStart, setAutoStart] = useState(false);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [history, setHistory] = useState<Array<{id: string; time: number; completedAt: string}>>([]);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  const loadSettings = useCallback(async () => {
    try {
      const savedSettings = await AsyncStorage.getItem(REST_TIMER_SETTINGS_KEY);
      if (savedSettings) {
        const settings: RestTimerSettings = JSON.parse(savedSettings);
        setSoundEnabled(settings.soundEnabled);
        setAutoStart(settings.autoStart);
        setVibrationEnabled(settings.vibrationEnabled ?? true);
      }
    } catch (error) {
      console.error('Error loading rest timer settings:', error);
    } finally {
      setSettingsLoaded(true);
    }
  }, []);

  const saveSettings = useCallback(async (settings: Partial<RestTimerSettings>) => {
    try {
      const current = {
        soundEnabled,
        autoStart,
        vibrationEnabled,
        ...settings,
      };
      await AsyncStorage.setItem(REST_TIMER_SETTINGS_KEY, JSON.stringify(current));
    } catch (error) {
      console.error('Error saving rest timer settings:', error);
    }
  }, [soundEnabled, autoStart, vibrationEnabled]);

  useEffect(() => {
    if (isPro) {
      loadSettings();
    }
  }, [isPro, loadSettings]);

  const handleSoundToggle = useCallback((value: boolean) => {
    setSoundEnabled(value);
    saveSettings({ soundEnabled: value });
  }, [saveSettings]);

  const handleAutoStartToggle = useCallback((value: boolean) => {
    setAutoStart(value);
    saveSettings({ autoStart: value });
  }, [saveSettings]);

  const handleVibrationToggle = useCallback((value: boolean) => {
    setVibrationEnabled(value);
    saveSettings({ vibrationEnabled: value });
  }, [saveSettings]);

  const presets = [
    { time: 30, label: '30s', color: '#10B981' },
    { time: 60, label: '1m', color: '#3B82F6' },
    { time: 90, label: '1.5m', color: '#8B5CF6' },
    { time: 120, label: '2m', color: '#F59E0B' },
    { time: 180, label: '3m', color: '#EF4444' },
  ];

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          const newTime = prev - 1;
          Animated.timing(progressAnim, {
            toValue: newTime / selectedTime,
            duration: 1000,
            useNativeDriver: false,
          }).start();
          return newTime;
        });
      }, 1000);
    } else if (timeLeft === 0) {
      setIsRunning(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      const newEntry = {
        id: Date.now().toString(),
        time: selectedTime,
        completedAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      };
      setHistory(prev => [newEntry, ...prev.slice(0, 9)]);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft, selectedTime, progressAnim]);

  const handleStart = () => {
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(selectedTime);
    progressAnim.setValue(1);
  };

  const handlePresetSelect = (time: number) => {
    setSelectedTime(time);
    setTimeLeft(time);
    setIsRunning(false);
    progressAnim.setValue(1);
  };

  const addTime = (seconds: number) => {
    setTimeLeft(prev => prev + seconds);
    setSelectedTime(prev => prev + seconds);
    progressAnim.setValue(1);
  };

  const skipRest = () => {
    setTimeLeft(0);
    setIsRunning(false);
    progressAnim.setValue(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = timeLeft / selectedTime;
  const circumference = 2 * Math.PI * 120;

  if (!isPro) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Rest Timer', headerShown: true }} />
        <View style={styles.lockedContainer}>
          <LockedFeature
            title="Smart Rest Timer"
            description="Optimize your rest periods with a smart adaptive timer. Choose from presets or create custom intervals. Pro users get adaptive recommendations based on workout intensity and fatigue levels."
            variant="card"
          />
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'Rest Timer',
          headerShown: true,
          headerRight: () => (
            <View style={{ marginRight: 8 }}>
              <ProBadge size="small" variant="minimal" />
            </View>
          ),
        }} 
      />

      <View style={styles.content}>
        <View style={styles.timerContainer}>
          <View style={styles.timerCircle}>
            <LinearGradient
              colors={progress > 0.5 ? ['#10B981', '#059669'] : progress > 0.25 ? ['#F59E0B', '#D97706'] : ['#EF4444', '#DC2626']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.timerGradient}
            >
              <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
              <Text style={styles.timerSubtext}>
                {timeLeft === 0 ? 'Rest Complete!' : isRunning ? 'Resting...' : 'Ready'}
              </Text>
            </LinearGradient>
          </View>

          <View style={styles.controls}>
            {!isRunning && timeLeft === selectedTime && (
              <TouchableOpacity style={styles.controlButton} onPress={handleStart}>
                <LinearGradient
                  colors={['#10B981', '#059669']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.controlButtonGradient}
                >
                  <Play size={32} color="#FFFFFF" fill="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            )}

            {isRunning && (
              <TouchableOpacity style={styles.controlButton} onPress={handlePause}>
                <LinearGradient
                  colors={['#F59E0B', '#D97706']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.controlButtonGradient}
                >
                  <Pause size={32} color="#FFFFFF" fill="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            )}

            {!isRunning && timeLeft !== selectedTime && (
              <>
                <TouchableOpacity style={styles.controlButton} onPress={handleStart}>
                  <LinearGradient
                    colors={['#10B981', '#059669']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.controlButtonGradient}
                  >
                    <Play size={32} color="#FFFFFF" fill="#FFFFFF" />
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity style={styles.controlButton} onPress={handleReset}>
                  <View style={styles.resetButton}>
                    <RotateCcw size={32} color="#6B7280" />
                  </View>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        <View style={styles.presetsSection}>
          <Text style={styles.presetsTitle}>Quick Presets</Text>
          <View style={styles.presets}>
            {presets.map((preset) => (
              <TouchableOpacity
                key={preset.time}
                style={[
                  styles.presetButton,
                  selectedTime === preset.time && styles.presetButtonActive,
                  { borderColor: preset.color },
                ]}
                onPress={() => handlePresetSelect(preset.time)}
                disabled={isRunning}
              >
                <Text
                  style={[
                    styles.presetLabel,
                    selectedTime === preset.time && { color: preset.color },
                  ]}
                >
                  {preset.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.settingsSection}>
          <Text style={styles.settingsTitle}>Settings</Text>
          <View style={[styles.settingRow, styles.settingRowDisabled]}>
            <View style={styles.settingLeft}>
              {soundEnabled ? <Volume2 size={20} color="#9CA3AF" /> : <VolumeX size={20} color="#9CA3AF" />}
              <View style={{ flex: 1 }}>
                <Text style={[styles.settingLabel, { color: '#9CA3AF' }]}>Sound</Text>
                <Text style={styles.comingSoonLabel}>Coming soon</Text>
              </View>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={() => {}}
              disabled
              trackColor={{ false: '#E5E7EB', true: '#E5E7EB' }}
              thumbColor="#F3F4F6"
            />
          </View>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Volume2 size={20} color="#8B5CF6" />
              <Text style={styles.settingLabel}>Vibration Alert</Text>
            </View>
            <Switch
              value={vibrationEnabled}
              onValueChange={handleVibrationToggle}
              trackColor={{ false: '#D1D5DB', true: '#C4B5FD' }}
              thumbColor={vibrationEnabled ? '#8B5CF6' : '#F3F4F6'}
            />
          </View>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Clock size={20} color="#8B5CF6" />
              <Text style={styles.settingLabel}>Auto-start next set</Text>
            </View>
            <Switch
              value={autoStart}
              onValueChange={handleAutoStartToggle}
              trackColor={{ false: '#D1D5DB', true: '#C4B5FD' }}
              thumbColor={autoStart ? '#8B5CF6' : '#F3F4F6'}
            />
          </View>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton} onPress={() => addTime(15)} disabled={isRunning}>
            <Plus size={18} color="#10B981" />
            <Text style={styles.actionButtonText}>+15s</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => addTime(30)} disabled={isRunning}>
            <Plus size={18} color="#10B981" />
            <Text style={styles.actionButtonText}>+30s</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionButton, styles.skipButton]} onPress={skipRest} disabled={!isRunning}>
            <Text style={styles.skipButtonText}>Skip</Text>
          </TouchableOpacity>
        </View>

        {history.length > 0 && (
          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>Recent Rest Periods</Text>
            {history.map((entry) => (
              <View key={entry.id} style={styles.historyCard}>
                <View style={styles.historyIcon}>
                  <Clock size={16} color="#8B5CF6" />
                </View>
                <View style={styles.historyContent}>
                  <Text style={styles.historyTime}>{formatTime(entry.time)}</Text>
                  <Text style={styles.historyTimestamp}>{entry.completedAt}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.tipCard}>
          <Clock size={20} color="#8B5CF6" />
          <Text style={styles.tipText}>
            💡 Rest periods of 1-3 minutes are ideal for strength and muscle growth
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  lockedContainer: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-around',
  },
  timerContainer: {
    alignItems: 'center',
    marginVertical: 40,
  },
  timerCircle: {
    width: 280,
    height: 280,
    borderRadius: 140,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 40,
  },
  timerGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerText: {
    fontSize: 64,
    fontWeight: '800' as const,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  timerSubtext: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600' as const,
  },
  controls: {
    flexDirection: 'row',
    gap: 20,
  },
  controlButton: {
    borderRadius: 40,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  controlButtonGradient: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetButton: {
    width: 80,
    height: 80,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 40,
  },
  presetsSection: {
    marginVertical: 20,
  },
  presetsTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 16,
    textAlign: 'center',
  },
  presets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  presetButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  presetButtonActive: {
    backgroundColor: '#F3F4F6',
    borderWidth: 3,
  },
  presetLabel: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#6B7280',
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#EDE9FE',
    borderRadius: 16,
    padding: 16,
    marginTop: 20,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: '#6B21A8',
    lineHeight: 20,
  },
  settingsSection: {
    marginTop: 20,
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 16,
    textAlign: 'center',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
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
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#374151',
  },
  settingRowDisabled: {
    opacity: 0.6,
  },
  comingSoonLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 14,
    borderWidth: 2,
    borderColor: '#10B981',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#10B981',
  },
  skipButton: {
    borderColor: '#EF4444',
  },
  skipButtonText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#EF4444',
  },
  historySection: {
    marginTop: 24,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 16,
    textAlign: 'center',
  },
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  historyIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyContent: {
    flex: 1,
  },
  historyTime: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 2,
  },
  historyTimestamp: {
    fontSize: 13,
    color: '#6B7280',
  },
});
