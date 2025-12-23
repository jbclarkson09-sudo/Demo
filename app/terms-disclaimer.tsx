import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Shield, ChevronLeft, AlertTriangle } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function TermsDisclaimerScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#6366F1', '#4F46E5']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 20 }]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ChevronLeft size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Shield size={32} color="#FFFFFF" />
          <Text style={styles.headerTitle}>Legal & Safety</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={true}>
        <View style={styles.warningBox}>
          <AlertTriangle size={24} color="#DC2626" />
          <Text style={styles.warningText}>Please read this important health and safety information carefully</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Important Health & Safety Notice</Text>
          <Text style={styles.paragraph}>
            This document contains critical information about the safe use of the Unnamed Fitness Tracking Demo App. Please read carefully before using any features of this application.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>General Disclaimer</Text>
          <Text style={styles.paragraph}>
            This app provides general fitness information and sample workout programs for educational and informational purposes only.
          </Text>
          <Text style={[styles.paragraph, styles.bold]}>This app is NOT:</Text>
          <Text style={styles.bulletPoint}>• A medical device</Text>
          <Text style={styles.bulletPoint}>• A substitute for professional medical advice, diagnosis, or treatment</Text>
          <Text style={styles.bulletPoint}>• Designed to diagnose, treat, cure, or prevent any disease or medical condition</Text>
          <Text style={styles.bulletPoint}>• A replacement for consultation with qualified healthcare professionals</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Medical Consultation Required</Text>
          <Text style={[styles.paragraph, styles.bold]}>You MUST consult your doctor before:</Text>
          <Text style={styles.bulletPoint}>• Beginning any new exercise program</Text>
          <Text style={styles.bulletPoint}>• Making significant changes to your current fitness routine</Text>
          <Text style={styles.bulletPoint}>• Following any workout recommendations in this app</Text>
          
          <Text style={[styles.paragraph, styles.bold, { marginTop: 16 }]}>Especially seek medical clearance if you:</Text>
          <Text style={styles.bulletPoint}>• Have any pre-existing medical conditions</Text>
          <Text style={styles.bulletPoint}>• Are taking any medications</Text>
          <Text style={styles.bulletPoint}>• Have cardiovascular disease, diabetes, or other chronic conditions</Text>
          <Text style={styles.bulletPoint}>• Are pregnant or nursing</Text>
          <Text style={styles.bulletPoint}>• Have a history of injuries</Text>
          <Text style={styles.bulletPoint}>• Experience any pain or discomfort during exercise</Text>
          <Text style={styles.bulletPoint}>• Are over 35 years old and have been inactive</Text>
          <Text style={styles.bulletPoint}>• Have a family history of heart disease</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Assumption of Risk</Text>
          <Text style={styles.paragraph}>By using this app, you acknowledge and agree that:</Text>
          <Text style={styles.bulletPoint}>
            <Text style={styles.bold}>Personal Responsibility:</Text> You assume all risks associated with physical exercise and use of this app.
          </Text>
          <Text style={styles.bulletPoint}>
            <Text style={styles.bold}>No Guarantees:</Text> Results may vary. No specific outcomes are guaranteed.
          </Text>
          <Text style={styles.bulletPoint}>
            <Text style={styles.bold}>Stop if Pain Occurs:</Text> If you experience pain, dizziness, shortness of breath, or any unusual symptoms during exercise, stop immediately and seek medical attention.
          </Text>
          <Text style={styles.bulletPoint}>
            <Text style={styles.bold}>Listen to Your Body:</Text> Only perform exercises within your physical capabilities. Never push beyond your limits.
          </Text>
          <Text style={styles.bulletPoint}>
            <Text style={styles.bold}>Proper Form:</Text> Improper exercise technique can result in injury. Consider working with a certified personal trainer to learn proper form.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Limitation of Liability</Text>
          <Text style={styles.paragraph}>To the fullest extent permitted by law:</Text>
          <Text style={styles.bulletPoint}>
            The developers, creators, and distributors of this app are NOT LIABLE for any injuries, damages, or losses resulting from use of this app.
          </Text>
          <Text style={styles.bulletPoint}>
            This includes, but is not limited to: physical injuries, property damage, loss of income, or any direct, indirect, incidental, or consequential damages.
          </Text>
          <Text style={styles.bulletPoint}>
            You use this app entirely at your own risk.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Exercise Safety Guidelines</Text>
          <Text style={styles.paragraph}>When using workout features in this app:</Text>
          <Text style={styles.bulletPoint}>1. <Text style={styles.bold}>Warm Up:</Text> Always warm up before exercising</Text>
          <Text style={styles.bulletPoint}>2. <Text style={styles.bold}>Cool Down:</Text> Always cool down and stretch after exercising</Text>
          <Text style={styles.bulletPoint}>3. <Text style={styles.bold}>Proper Equipment:</Text> Use appropriate equipment and ensure it's in good condition</Text>
          <Text style={styles.bulletPoint}>4. <Text style={styles.bold}>Safe Environment:</Text> Exercise in a safe, clear space</Text>
          <Text style={styles.bulletPoint}>5. <Text style={styles.bold}>Hydration:</Text> Stay properly hydrated</Text>
          <Text style={styles.bulletPoint}>6. <Text style={styles.bold}>Rest:</Text> Allow adequate rest between workouts</Text>
          <Text style={styles.bulletPoint}>7. <Text style={styles.bold}>Form First:</Text> Prioritize proper form over weight or repetitions</Text>
          <Text style={styles.bulletPoint}>8. <Text style={styles.bold}>Progressive Overload:</Text> Increase intensity gradually</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Exercise Instructions Disclaimer</Text>
          <Text style={styles.paragraph}>
            Exercise instructions and descriptions provided in the Exercise Library are for general educational purposes only.
          </Text>
          <Text style={styles.bulletPoint}>• Form and technique may vary by individual</Text>
          <Text style={styles.bulletPoint}>• Consult a certified fitness professional for personalized instruction</Text>
          <Text style={styles.bulletPoint}>• Watch video tutorials from reputable sources to learn proper form</Text>
          <Text style={styles.bulletPoint}>• Start with lighter weights or easier variations until you master the movement</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>User Responsibility</Text>
          <Text style={styles.paragraph}>You are responsible for:</Text>
          <Text style={styles.bulletPoint}>• Ensuring you are physically capable of performing exercises</Text>
          <Text style={styles.bulletPoint}>• Using proper form and technique</Text>
          <Text style={styles.bulletPoint}>• Selecting appropriate weights and difficulty levels</Text>
          <Text style={styles.bulletPoint}>• Modifying or stopping exercises as needed</Text>
          <Text style={styles.bulletPoint}>• Seeking professional guidance when necessary</Text>
        </View>

        <View style={[styles.section, { marginBottom: 40 }]}>
          <Text style={styles.sectionTitle}>Contact</Text>
          <Text style={styles.paragraph}>
            If you have questions about these terms or need support, use the "Report a Problem" feature in Settings or contact through the Help & Feedback section.
          </Text>
          <Text style={[styles.paragraph, styles.bold, { marginTop: 16 }]}>
            Remember: Your health and safety are paramount. When in doubt, always consult a qualified healthcare or fitness professional.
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
  header: {
    paddingBottom: 30,
    paddingHorizontal: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#DC2626',
    lineHeight: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 24,
    color: '#374151',
    marginBottom: 12,
  },
  bold: {
    fontWeight: '700' as const,
    color: '#111827',
  },
  bulletPoint: {
    fontSize: 14,
    lineHeight: 24,
    color: '#4B5563',
    marginBottom: 8,
    marginLeft: 16,
  },
});
