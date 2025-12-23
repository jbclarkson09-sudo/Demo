import { Modal, View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { AlertTriangle, X } from 'lucide-react-native';

interface DisclaimerModalProps {
  visible: boolean;
  onClose: () => void;
  onAccept: () => void;
}

export default function DisclaimerModal({ visible, onClose, onAccept }: DisclaimerModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <AlertTriangle size={32} color="#DC2626" />
            </View>
            <Text style={styles.title}>Important Disclaimer</Text>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <Text style={styles.paragraph}>
              This app provides general fitness information and sample workout programs.
            </Text>

            <Text style={styles.paragraph}>
              <Text style={styles.bold}>It is not a substitute for professional medical advice, diagnosis, or treatment.</Text>
            </Text>

            <Text style={styles.paragraph}>
              <Text style={styles.bold}>Always consult your doctor before beginning any exercise program.</Text> If you experience any pain, discomfort, dizziness, or other unusual symptoms during exercise, stop immediately and seek medical attention.
            </Text>

            <Text style={styles.paragraph}>
              Use of this app is at your own risk. The developers are not liable for any injury or damage that may result from following exercises or recommendations in this app.
            </Text>

            <Text style={styles.paragraph}>
              This app does not diagnose or treat medical conditions. If you have any pre-existing medical conditions, injuries, or take medication, consult a qualified healthcare professional before using this app.
            </Text>

            <View style={styles.warningBox}>
              <Text style={styles.warningText}>
                By continuing to use this app, you acknowledge that you have read, understood, and agree to this disclaimer.
              </Text>
            </View>
          </ScrollView>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.acceptButton}
              onPress={onAccept}
              activeOpacity={0.8}
            >
              <Text style={styles.acceptButtonText}>I Understand & Accept</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    maxWidth: 500,
    width: '100%',
    maxHeight: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 10,
  },
  header: {
    alignItems: 'center',
    paddingTop: 32,
    paddingHorizontal: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#111827',
    textAlign: 'center' as const,
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 24,
    color: '#374151',
    marginBottom: 16,
  },
  bold: {
    fontWeight: '700' as const,
    color: '#111827',
  },
  warningBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  warningText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#92400E',
    fontWeight: '600' as const,
  },
  actions: {
    padding: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  acceptButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  acceptButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
});
