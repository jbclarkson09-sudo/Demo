import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Shield } from 'lucide-react-native';

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'Privacy Policy',
          headerStyle: { backgroundColor: '#8B5CF6' },
          headerTintColor: '#FFFFFF',
        }} 
      />

      <ScrollView 
        style={styles.content}
        contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={true}
      >
        <View style={styles.header}>
          <Shield size={40} color="#8B5CF6" />
          <Text style={styles.title}>Privacy Policy</Text>
          <Text style={styles.effectiveDate}>Effective Date: [Insert date]</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.appInfo}>
            <Text style={styles.bold}>App Name:</Text> Unnamed Fitness Tracking Demo App{'\n'}
            <Text style={styles.bold}>Original Developer:</Text> Jonathan Beau Clarkson Jr
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Purpose of Data Collection</Text>
          <Text style={styles.paragraph}>
            This demo app may collect limited information such as user-entered stats, login credentials, and workout preferences. Data collection exists solely to demonstrate user functionality and app features.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Data Storage</Text>
          <Text style={styles.paragraph}>
            All information entered into this app is stored locally on the device or within a temporary testing database. No guarantees are made for encryption, protection, or long-term data retention.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. No Third-Party Data Sharing</Text>
          <Text style={styles.paragraph}>
            The Developer does not sell or share user data with third parties. However, since this is a demo, buyers of this app may alter data systems or integrations after purchase.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Mock Data</Text>
          <Text style={styles.paragraph}>
            The app may use simulated or placeholder data to demonstrate functionality. Any resemblance to real persons or accounts is coincidental.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. User Rights</Text>
          <Text style={styles.paragraph}>
            Users may delete their data by uninstalling the demo app. No remote deletion or account management is supported in this version.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. Children&apos;s Privacy</Text>
          <Text style={styles.paragraph}>
            This demo is not directed toward children under 16. Use by minors should be supervised by a parent or guardian.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. Updates to Policy</Text>
          <Text style={styles.paragraph}>
            As this is a demonstration product, updates to this Privacy Policy may occur before sale. Buyers must replace this document with their own policies upon final deployment.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>8. Contact</Text>
          <Text style={styles.paragraph}>
            For questions or requests related to this demo, contact the Developer directly through the platform where this demo was distributed or offered for sale.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Your privacy is important to us. While this is a demonstration app, we take data handling seriously and encourage transparency in all stages of development.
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
  },
  contentContainer: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    paddingBottom: 24,
    borderBottomWidth: 2,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#111827',
    marginTop: 16,
    textAlign: 'center',
  },
  effectiveDate: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    fontStyle: 'italic',
  },
  appInfo: {
    fontSize: 15,
    lineHeight: 24,
    color: '#374151',
    backgroundColor: '#F3F4F6',
    padding: 16,
    borderRadius: 12,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 24,
    color: '#374151',
  },
  bold: {
    fontWeight: '700' as const,
  },
  footer: {
    marginTop: 16,
    paddingTop: 24,
    borderTopWidth: 2,
    borderTopColor: '#E5E7EB',
  },
  footerText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#6B7280',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
