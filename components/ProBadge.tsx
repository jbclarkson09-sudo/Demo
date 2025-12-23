import { View, Text, StyleSheet } from 'react-native';
import { Crown } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface ProBadgeProps {
  size?: 'small' | 'medium' | 'large';
  variant?: 'default' | 'minimal' | 'gradient';
}

export default function ProBadge({ size = 'medium', variant = 'default' }: ProBadgeProps) {
  const iconSize = size === 'small' ? 14 : size === 'medium' ? 18 : 24;
  const fontSize = size === 'small' ? 11 : size === 'medium' ? 13 : 16;
  const padding = size === 'small' ? 4 : size === 'medium' ? 6 : 8;

  if (variant === 'minimal') {
    return (
      <View style={[styles.badgeMinimal, { paddingHorizontal: padding, paddingVertical: padding - 2 }]}>
        <Crown size={iconSize} color="#F59E0B" />
        <Text style={[styles.textMinimal, { fontSize }]}>Pro</Text>
      </View>
    );
  }

  if (variant === 'gradient') {
    return (
      <LinearGradient
        colors={['#F59E0B', '#D97706']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.badgeGradient, { paddingHorizontal: padding + 2, paddingVertical: padding }]}
      >
        <Crown size={iconSize} color="#FFFFFF" />
        <Text style={[styles.textGradient, { fontSize }]}>Pro</Text>
      </LinearGradient>
    );
  }

  return (
    <View style={[styles.badge, { paddingHorizontal: padding + 2, paddingVertical: padding }]}>
      <Crown size={iconSize} color="#F59E0B" />
      <Text style={[styles.text, { fontSize }]}>Pro</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  badgeMinimal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
  },
  badgeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 12,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  text: {
    fontWeight: '700' as const,
    color: '#92400E',
  },
  textMinimal: {
    fontWeight: '600' as const,
    color: '#92400E',
  },
  textGradient: {
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
});
