import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { AlertCircle } from 'lucide-react-native';
import { Stack } from 'expo-router';

export default function DeveloperNotesScreen() {
  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'Developer Notes',
          headerStyle: { backgroundColor: '#8B5CF6' },
          headerTintColor: '#FFFFFF',
        }} 
      />
      
      <ScrollView style={styles.content}>
        <View style={styles.warningCard}>
          <AlertCircle size={24} color="#F59E0B" />
          <Text style={styles.warningText}>
            This app contains simulated features that require real integrations after export.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔐 Google OAuth (Simulated)</Text>
          <Text style={styles.description}>
            The Google sign-in flow is currently simulated. To enable real OAuth:
          </Text>
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>
              1. Create OAuth 2.0 credentials in Google Cloud Console{'\n'}
              2. Add client_id and client_secret to your environment{'\n'}
              3. Install: expo install expo-auth-session expo-web-browser{'\n'}
              4. Replace simulated flow in app/onboarding.tsx{'\n'}
              {'\n'}
              {'TODO: Replace simulated Google OAuth'}{'\n'}
              {'File: app/onboarding.tsx'}{'\n'}
              {'Search for: handleGoogleSignIn'}{'\n'}
              {'\n'}
              Required env vars:{'\n'}
              - EXPO_PUBLIC_GOOGLE_CLIENT_ID{'\n'}
              - EXPO_PUBLIC_GOOGLE_CLIENT_SECRET
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💳 Pro Subscription (Simulated)</Text>
          <Text style={styles.description}>
            The Pro subscription checkout is simulated. To enable real payments:
          </Text>
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>
              Option 1: App Store / Play Store IAP{'\n'}
              - expo install expo-in-app-purchases{'\n'}
              - Configure products in App Store Connect / Play Console{'\n'}
              {'\n'}
              Option 2: Stripe{'\n'}
              - Install @stripe/stripe-react-native{'\n'}
              - Set up Stripe backend endpoint{'\n'}
              {'\n'}
              {'TODO: Replace simulated subscription'}{'\n'}
              {'File: app/subscription-checkout.tsx'}{'\n'}
              {'\n'}
              Required:{'\n'}
              - Stripe publishable key or IAP product IDs{'\n'}
              - Backend endpoint for subscription management
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>❤️ Health Sync (Simulated)</Text>
          <Text style={styles.description}>
            Health data sync is simulated with sample data. To enable real sync:
          </Text>
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>
              iOS: Apple HealthKit{'\n'}
              - expo install expo-health{'\n'}
              - Add HealthKit capability in Xcode{'\n'}
              - Request permissions in Info.plist{'\n'}
              {'\n'}
              Android: Google Fit{'\n'}
              - expo install expo-health{'\n'}
              - Enable Google Fit API in Google Cloud{'\n'}
              - Add OAuth scopes for fitness data{'\n'}
              {'\n'}
              {'TODO: Replace simulated health sync'}{'\n'}
              {'File: contexts/UserContext.tsx'}{'\n'}
              {'Search for: simulateHealthSync'}{'\n'}
              {'\n'}
              Note: Health data requires native builds{'\n'}
              (not available in Expo Go)
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📷 Barcode Scanner (Simulated)</Text>
          <Text style={styles.description}>
            Barcode scanning uses a sample food database. To enable real scanning:
          </Text>
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>
              1. Camera already available via expo-camera{'\n'}
              2. Integrate with food database API:{'\n'}
              {'\n'}
              Option 1: Open Food Facts{'\n'}
              - API: https://world.openfoodfacts.org/api/v0/product/[barcode].json{'\n'}
              - Free, open-source database{'\n'}
              {'\n'}
              Option 2: USDA FoodData Central{'\n'}
              - API: https://api.nal.usda.gov/fdc/v1/{'\n'}
              - Requires API key (free){'\n'}
              {'\n'}
              {'TODO: Replace sample food database'}{'\n'}
              {'File: mocks/foods.ts'}{'\n'}
              {'Replace with API calls'}{'\n'}
              {'\n'}
              Required:{'\n'}
              - API key for chosen food database{'\n'}
              - Network request handling
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔔 Push Notifications (Simulated)</Text>
          <Text style={styles.description}>
            Notifications are simulated. To enable real push notifications:
          </Text>
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>
              1. expo install expo-notifications{'\n'}
              2. Configure push notification credentials:{'\n'}
              {'\n'}
              iOS: Apple Push Notification service (APNs){'\n'}
              - Generate APNs key in Apple Developer{'\n'}
              - Add to Expo project settings{'\n'}
              {'\n'}
              Android: Firebase Cloud Messaging (FCM){'\n'}
              - Create Firebase project{'\n'}
              - Add google-services.json{'\n'}
              - Configure FCM server key{'\n'}
              {'\n'}
              {'TODO: Replace simulated notifications'}{'\n'}
              {'File: app/(tabs)/settings.tsx'}{'\n'}
              {'Search for: handleNotifications'}{'\n'}
              {'\n'}
              Backend needed for:{'\n'}
              - Scheduled reminders{'\n'}
              - Goal achievement alerts{'\n'}
              - Workout reminders
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💾 Data Export/Import</Text>
          <Text style={styles.description}>
            Local data export/import is implemented. Data is stored in AsyncStorage.
          </Text>
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>
              Current implementation:{'\n'}
              - Export: JSON file with all user data{'\n'}
              - Import: Restore from JSON file{'\n'}
              {'\n'}
              Storage keys:{'\n'}
              - @fitness_user_profile{'\n'}
              - @fitness_daily_logs{'\n'}
              - @fitness_progress{'\n'}
              {'\n'}
              To add cloud sync:{'\n'}
              - Set up backend API{'\n'}
              - Implement sync on app launch{'\n'}
              - Handle conflict resolution
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎯 Referral System</Text>
          <Text style={styles.description}>
            Referral codes are generated locally. To enable real tracking:
          </Text>
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>
              Current: Local simulation only{'\n'}
              {'\n'}
              To implement real referrals:{'\n'}
              1. Create backend API endpoint{'\n'}
              2. Track referral code usage{'\n'}
              3. Award perks to both users{'\n'}
              4. Store referral relationships{'\n'}
              {'\n'}
              Backend endpoints needed:{'\n'}
              - POST /api/referrals/validate{'\n'}
              - POST /api/referrals/redeem{'\n'}
              - GET /api/referrals/stats{'\n'}
              {'\n'}
              {'TODO: Replace local referral system'}{'\n'}
              {'File: contexts/UserContext.tsx'}{'\n'}
              {'Search for: referralCode'}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Analytics & Tracking</Text>
          <Text style={styles.description}>
            No analytics are currently implemented. Recommended integrations:
          </Text>
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>
              Option 1: Firebase Analytics{'\n'}
              - expo install @react-native-firebase/analytics{'\n'}
              {'\n'}
              Option 2: Amplitude{'\n'}
              - npm install @amplitude/analytics-react-native{'\n'}
              {'\n'}
              Option 3: Mixpanel{'\n'}
              - npm install mixpanel-react-native{'\n'}
              {'\n'}
              Events to track:{'\n'}
              - User signup / onboarding completion{'\n'}
              - Meal logging{'\n'}
              - Workout completion{'\n'}
              - Goal achievement{'\n'}
              - Pro subscription purchase{'\n'}
              - Referral code usage
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔒 Privacy & Compliance</Text>
          <Text style={styles.description}>
            Important considerations for production:
          </Text>
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>
              Age Gate:{'\n'}
              - Implement age verification (12+ target){'\n'}
              - Require parental consent for minors{'\n'}
              {'\n'}
              COPPA Compliance (US):{'\n'}
              - No data collection from users under 13{'\n'}
              - Parental consent mechanism{'\n'}
              {'\n'}
              GDPR Compliance (EU):{'\n'}
              - Data deletion requests{'\n'}
              - Export user data{'\n'}
              - Clear consent mechanisms{'\n'}
              {'\n'}
              Health Data:{'\n'}
              - Encrypt sensitive health information{'\n'}
              - Secure data transmission (HTTPS){'\n'}
              - Clear privacy policy{'\n'}
              - HIPAA considerations if applicable
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚀 Deployment Checklist</Text>
          <View style={styles.codeBlock}>
            <Text style={styles.codeText}>
              Before submitting to app stores:{'\n'}
              {'\n'}
              ✓ Replace all simulated features{'\n'}
              ✓ Set up backend API{'\n'}
              ✓ Configure OAuth credentials{'\n'}
              ✓ Set up payment processing{'\n'}
              ✓ Implement push notifications{'\n'}
              ✓ Add analytics tracking{'\n'}
              ✓ Create privacy policy{'\n'}
              ✓ Create terms of service{'\n'}
              ✓ Test on real devices{'\n'}
              ✓ Implement error tracking (Sentry){'\n'}
              ✓ Set up app store listings{'\n'}
              ✓ Prepare marketing materials{'\n'}
              ✓ Configure app icons & splash screens{'\n'}
              ✓ Test IAP in sandbox environment
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            This app is production-ready in terms of UI/UX and local functionality.
            All simulated features have clear integration points marked with TODO comments.
          </Text>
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
  content: {
    flex: 1,
    padding: 24,
  },
  warningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: '#92400E',
    lineHeight: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  codeBlock: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#374151',
  },
  codeText: {
    fontSize: 12,
    color: '#D1D5DB',
    fontFamily: 'monospace',
    lineHeight: 18,
  },
  footer: {
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 40,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  footerText: {
    fontSize: 14,
    color: '#4338CA',
    lineHeight: 20,
    textAlign: 'center',
  },
});
