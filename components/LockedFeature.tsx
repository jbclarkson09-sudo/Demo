import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Lock, Crown } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

interface LockedFeatureProps {
  title: string;
  description: string;
  variant?: 'card' | 'inline' | 'overlay';
  onUpgradePress?: () => void;
}

export default function LockedFeature({ 
  title, 
  description, 
  variant = 'card',
  onUpgradePress 
}: LockedFeatureProps) {
  const router = useRouter();

  const handleUpgrade = () => {
    if (onUpgradePress) {
      onUpgradePress();
    } else {
      router.push('/subscription-checkout');
    }
  };

  if (variant === 'inline') {
    return (
      <TouchableOpacity style={styles.inlineContainer} onPress={handleUpgrade}>
        <View style={styles.inlineContent}>
          <Lock size={16} color="#9CA3AF" />
          <Text style={styles.inlineText}>{title}</Text>
        </View>
        <View style={styles.proTag}>
          <Crown size={12} color="#F59E0B" />
          <Text style={styles.proTagText}>Pro</Text>
        </View>
      </TouchableOpacity>
    );
  }

  if (variant === 'overlay') {
    return (
      <View style={styles.overlayContainer}>
        <View style={styles.overlayBlur}>
          <Lock size={32} color="#FFFFFF" />
          <Text style={styles.overlayTitle}>{title}</Text>
          <Text style={styles.overlayDescription}>{description}</Text>
          <TouchableOpacity style={styles.overlayButton} onPress={handleUpgrade}>
            <LinearGradient
              colors={['#F59E0B', '#D97706']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.overlayButtonGradient}
            >
              <Crown size={18} color="#FFFFFF" />
              <Text style={styles.overlayButtonText}>Upgrade to Pro</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.cardContainer}>
      <View style={styles.cardHeader}>
        <View style={styles.lockIcon}>
          <Lock size={24} color="#9CA3AF" />
        </View>
        <View style={styles.cardHeaderText}>
          <Text style={styles.cardTitle}>{title}</Text>
          <View style={styles.proBadge}>
            <Crown size={14} color="#F59E0B" />
            <Text style={styles.proBadgeText}>Pro Feature</Text>
          </View>
        </View>
      </View>
      
      <Text style={styles.cardDescription}>{description}</Text>
      
      <TouchableOpacity style={styles.upgradeButton} onPress={handleUpgrade}>
        <LinearGradient
          colors={['#F59E0B', '#D97706']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.upgradeButtonGradient}
        >
          <Crown size={18} color="#FFFFFF" />
          <Text style={styles.upgradeButtonText}>Upgrade to Unlock</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  lockIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 4,
  },
  proBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  proBadgeText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#F59E0B',
  },
  cardDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  upgradeButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  upgradeButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  upgradeButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  inlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  inlineContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  inlineText: {
    fontSize: 15,
    fontWeight: '500' as const,
    color: '#6B7280',
  },
  proTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  proTagText: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: '#F59E0B',
  },
  overlayContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  overlayBlur: {
    backgroundColor: 'rgba(17, 24, 39, 0.95)',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    maxWidth: 320,
    margin: 20,
    borderWidth: 2,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  overlayTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  overlayDescription: {
    fontSize: 15,
    color: '#D1D5DB',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  overlayButton: {
    borderRadius: 12,
    overflow: 'hidden',
    width: '100%',
  },
  overlayButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  overlayButtonText: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
});
