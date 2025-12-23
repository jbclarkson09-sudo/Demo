import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FileText } from 'lucide-react-native';

export default function TermsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'Terms & Conditions',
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
          <FileText size={40} color="#8B5CF6" />
          <Text style={styles.title}>Terms & Conditions</Text>
          <Text style={styles.effectiveDate}>Effective Date: [Insert date]</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.appInfo}>
            <Text style={styles.bold}>App Name:</Text> Unnamed Fitness Tracking Demo App{'\n'}
            <Text style={styles.bold}>Original Developer:</Text> Jonathan Beau Clarkson Jr
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Purpose</Text>
          <Text style={styles.paragraph}>
            This application is a demonstration product intended to showcase functionality, design, and development capability for potential buyers or partners. It is not intended for commercial public release or general consumer use in its current state.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Acceptance of Terms</Text>
          <Text style={styles.paragraph}>
            By accessing or using this demo, the user (&quot;You&quot;) agrees to these Terms. If you do not agree, you must not use or interact with the app.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Intellectual Property</Text>
          <Text style={styles.paragraph}>
            All design elements, source code, layout, and related assets of this demo are the property of the Developer unless otherwise stated. Upon purchase or transfer, rights and ownership of code, assets, and trademarks will be determined by a written sales agreement between the Developer and Buyer.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. App Functionality</Text>
          <Text style={styles.paragraph}>
            This demo app is provided &quot;as-is&quot; for preview purposes only. Features may not be complete, accurate, or functional. The Developer makes no guarantees that all components, integrations, or data storage systems work as intended.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Fitness Disclaimer</Text>
          <Text style={styles.paragraph}>
            This app is not a medical device and does not provide medical or health advice. All information, workouts, or nutritional content are for demonstration only. Users and future buyers are responsible for verifying all health and fitness content before use or resale.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. Limitation of Liability</Text>
          <Text style={styles.paragraph}>
            Under no circumstances shall the Developer be held liable for:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bullet}>• Injuries, data loss, or damages resulting from use or misuse of the demo.</Text>
            <Text style={styles.bullet}>• Bugs, crashes, or malfunctions in the code.</Text>
            <Text style={styles.bullet}>• Any issue arising after the app is purchased or modified by the buyer.</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. User Accounts and Data</Text>
          <Text style={styles.paragraph}>
            The demo may include mock account systems or data entry for testing. No guarantee of security, storage, or accuracy is made. Any user data entered is stored locally or temporarily and is not guaranteed to be private or persistent.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>8. Sale and Transfer</Text>
          <Text style={styles.paragraph}>
            In the event of sale, all future terms of service and privacy policies must be rewritten and reissued by the buyer to reflect ownership and ongoing compliance.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>9. Governing Law</Text>
          <Text style={styles.paragraph}>
            This agreement shall be governed by and construed under the laws of the United States.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            For questions or concerns regarding these terms, please contact the Developer through the platform where this demo was distributed or offered for sale.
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
  bulletList: {
    marginTop: 12,
    gap: 8,
  },
  bullet: {
    fontSize: 15,
    lineHeight: 24,
    color: '#374151',
    paddingLeft: 8,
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
