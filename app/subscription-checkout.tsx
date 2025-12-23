import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Crown, Check } from 'lucide-react-native';
import { Stack, useRouter } from 'expo-router';
import { useUser } from '@/contexts/UserContext';
import { PRO_USER_BENEFITS } from '@/contexts/SubscriptionContext';

export default function SubscriptionCheckoutScreen() {
  const router = useRouter();
  const { updateProfile } = useUser();
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('yearly');
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePurchase = async () => {
    setIsProcessing(true);
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const expiresAt = new Date();
    if (selectedPlan === 'monthly') {
      expiresAt.setMonth(expiresAt.getMonth() + 1);
    } else {
      expiresAt.setFullYear(expiresAt.getFullYear() + 1);
    }
    
    await updateProfile({ 
      subscriptionTier: 'pro',
      subscriptionExpiresAt: expiresAt.toISOString(),
    });
    
    setIsProcessing(false);
    
    Alert.alert(
      'Welcome to Pro!',
      'Your subscription is now active. Enjoy all premium features!',
      [
        {
          text: 'Get Started',
          onPress: () => router.replace('/(tabs)'),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'Upgrade to Pro',
          headerStyle: { backgroundColor: '#F59E0B' },
          headerTintColor: '#FFFFFF',
          presentation: 'modal',
        }} 
      />
      
      <ScrollView style={styles.content}>
        <LinearGradient
          colors={['#F59E0B', '#D97706']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <Crown size={48} color="#FFFFFF" />
          <Text style={styles.heroTitle}>Unlock Pro Features</Text>
          <Text style={styles.heroSubtitle}>
            Get the most out of your fitness journey
          </Text>
        </LinearGradient>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What&apos;s Included</Text>
          
          <View style={styles.featuresList}>
            {PRO_USER_BENEFITS.map((benefit, index) => (
              <View key={index} style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Check size={18} color="#10B981" />
                </View>
                <Text style={styles.featureText}>{benefit}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose Your Plan</Text>
          
          <TouchableOpacity
            style={[styles.planCard, selectedPlan === 'yearly' && styles.planCardActive]}
            onPress={() => setSelectedPlan('yearly')}
          >
            <View style={styles.planHeader}>
              <View style={styles.planInfo}>
                <Text style={styles.planName}>Yearly</Text>
                <Text style={styles.planSavings}>Save 33%</Text>
              </View>
              <View style={styles.planPricing}>
                <Text style={styles.planPrice}>$39.99</Text>
                <Text style={styles.planPeriod}>/year</Text>
              </View>
            </View>
            <Text style={styles.planDescription}>
              Best value • $3.33/month
            </Text>
            {selectedPlan === 'yearly' && (
              <View style={styles.selectedBadge}>
                <Check size={16} color="#FFFFFF" />
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.planCard, selectedPlan === 'monthly' && styles.planCardActive]}
            onPress={() => setSelectedPlan('monthly')}
          >
            <View style={styles.planHeader}>
              <View style={styles.planInfo}>
                <Text style={styles.planName}>Monthly</Text>
              </View>
              <View style={styles.planPricing}>
                <Text style={styles.planPrice}>$4.99</Text>
                <Text style={styles.planPeriod}>/month</Text>
              </View>
            </View>
            <Text style={styles.planDescription}>
              Flexible monthly billing
            </Text>
            {selectedPlan === 'monthly' && (
              <View style={styles.selectedBadge}>
                <Check size={16} color="#FFFFFF" />
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.simulationNotice}>
          <Text style={styles.simulationText}>
            ⚠️ This is a simulated checkout. No actual payment will be processed.
            {'\n\n'}
            To enable real payments, integrate with App Store IAP or Stripe.
            See Developer Notes for details.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.purchaseButton, isProcessing && styles.purchaseButtonDisabled]}
          onPress={handlePurchase}
          disabled={isProcessing}
        >
          <LinearGradient
            colors={['#F59E0B', '#D97706']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.purchaseButtonGradient}
          >
            <Text style={styles.purchaseButtonText}>
              {isProcessing ? 'Processing...' : `Subscribe ${selectedPlan === 'yearly' ? '$39.99/year' : '$4.99/month'}`}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
        
        <Text style={styles.footerNote}>
          Cancel anytime. Terms and conditions apply.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    flex: 1,
  },
  heroCard: {
    alignItems: 'center',
    padding: 40,
    margin: 24,
    marginBottom: 16,
    borderRadius: 24,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#FEF3C7',
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 16,
  },
  featuresList: {
    gap: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  featureIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500' as const,
    color: '#111827',
    lineHeight: 22,
  },
  planCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    position: 'relative',
  },
  planCardActive: {
    borderColor: '#F59E0B',
    backgroundColor: '#FFFBEB',
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 4,
  },
  planSavings: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#10B981',
  },
  planPricing: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  planPrice: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: '#111827',
  },
  planPeriod: {
    fontSize: 16,
    color: '#6B7280',
    marginLeft: 4,
  },
  planDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  selectedBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  simulationNotice: {
    marginHorizontal: 24,
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  simulationText: {
    fontSize: 12,
    color: '#92400E',
    lineHeight: 18,
  },
  footer: {
    padding: 24,
    paddingBottom: 40,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  purchaseButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  purchaseButtonDisabled: {
    opacity: 0.6,
  },
  purchaseButtonGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  purchaseButtonText: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  footerNote: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
  },
});
