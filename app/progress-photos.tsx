import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Modal, Alert } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Camera, Image as ImageIcon, X, Plus, Trash2 } from 'lucide-react-native';
import { useProgressPhotos } from '@/contexts/ProgressPhotoContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import LockedFeature from '@/components/LockedFeature';
import ProBadge from '@/components/ProBadge';

export default function ProgressPhotosScreen() {
  const { photos, addPhoto, deletePhoto } = useProgressPhotos();
  const { isPro, features } = useSubscription();
  const router = useRouter();
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const handleAddPhoto = () => {
    Alert.alert(
      'Add Progress Photo',
      'In production, this would open the camera or photo library.\n\nRequires expo-image-picker integration.',
      [{ text: 'OK' }]
    );
  };

  const handleDeletePhoto = (photoId: string) => {
    Alert.alert(
      'Delete Photo',
      'Are you sure you want to delete this photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deletePhoto(photoId),
        },
      ]
    );
  };

  if (!features.progress.photoComparison && !isPro) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Progress Photos', headerShown: true }} />
        <View style={styles.lockedContainer}>
          <LockedFeature
            title="Progress Photos"
            description="Track your visual transformation with progress photos. Compare before and after pictures, add measurements, and celebrate your journey with visual proof of your hard work."
            variant="card"
          />
        </View>
      </View>
    );
  }

  const selectedPhotoData = selectedPhoto ? photos.find(p => p.id === selectedPhoto) : null;

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'Progress Photos',
          headerShown: true,
          headerRight: () => isPro && (
            <View style={{ marginRight: 8 }}>
              <ProBadge size="small" variant="minimal" />
            </View>
          ),
        }} 
      />

      <ScrollView style={styles.content}>
        {!isPro && (
          <View style={styles.upgradeHint}>
            <Text style={styles.upgradeHintText}>
              💡 Free users can view last 30 days. Upgrade to Pro for unlimited photo history!
            </Text>
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Progress</Text>
            <TouchableOpacity style={styles.addButton} onPress={handleAddPhoto}>
              <Plus size={20} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Add Photo</Text>
            </TouchableOpacity>
          </View>

          {photos.length === 0 && (
            <View style={styles.emptyState}>
              <Camera size={48} color="#D1D5DB" />
              <Text style={styles.emptyStateTitle}>No Photos Yet</Text>
              <Text style={styles.emptyStateText}>
                Start capturing your fitness journey with progress photos!
              </Text>
              <TouchableOpacity style={styles.emptyStateButton} onPress={handleAddPhoto}>
                <LinearGradient
                  colors={['#3B82F6', '#2563EB']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.emptyStateButtonGradient}
                >
                  <Camera size={18} color="#FFFFFF" />
                  <Text style={styles.emptyStateButtonText}>Add First Photo</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.photoGrid}>
            {photos.map((photo) => (
              <TouchableOpacity
                key={photo.id}
                style={styles.photoCard}
                onPress={() => setSelectedPhoto(photo.id)}
                activeOpacity={0.8}
              >
                {photo.imageUri && photo.imageUri.trim() !== '' ? (
                  <Image
                    source={{ uri: photo.imageUri }}
                    style={styles.photoImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.photoPlaceholder}>
                    <ImageIcon size={32} color="#9CA3AF" />
                    <Text style={styles.photoPlaceholderText}>Photo</Text>
                  </View>
                )}
                <View style={styles.photoInfo}>
                  <Text style={styles.photoDate}>
                    {new Date(photo.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </Text>
                  {photo.weight && (
                    <Text style={styles.photoWeight}>{photo.weight} kg</Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={!!selectedPhotoData}
        animationType="fade"
        transparent
        onRequestClose={() => setSelectedPhoto(null)}
      >
        {selectedPhotoData && (
          <View style={styles.modalOverlay}>
            <View style={styles.photoModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {new Date(selectedPhotoData.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </Text>
                <TouchableOpacity onPress={() => setSelectedPhoto(null)}>
                  <X size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              {selectedPhotoData.imageUri && selectedPhotoData.imageUri.trim() !== '' ? (
                <Image
                  source={{ uri: selectedPhotoData.imageUri }}
                  style={styles.photoPreview}
                  resizeMode="contain"
                />
              ) : (
                <View style={styles.photoPreview}>
                  <ImageIcon size={64} color="#9CA3AF" />
                  <Text style={styles.photoPreviewText}>Photo Preview</Text>
                </View>
              )}

              {(selectedPhotoData.weight || selectedPhotoData.bodyfat) && (
                <View style={styles.photoStats}>
                  {selectedPhotoData.weight && (
                    <View style={styles.photoStat}>
                      <Text style={styles.photoStatLabel}>Weight</Text>
                      <Text style={styles.photoStatValue}>{selectedPhotoData.weight} kg</Text>
                    </View>
                  )}
                  {selectedPhotoData.bodyfat && (
                    <View style={styles.photoStat}>
                      <Text style={styles.photoStatLabel}>Body Fat</Text>
                      <Text style={styles.photoStatValue}>{selectedPhotoData.bodyfat}%</Text>
                    </View>
                  )}
                </View>
              )}

              {selectedPhotoData.notes && (
                <View style={styles.photoNotes}>
                  <Text style={styles.photoNotesLabel}>Notes</Text>
                  <Text style={styles.photoNotesText}>{selectedPhotoData.notes}</Text>
                </View>
              )}

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => {
                  setSelectedPhoto(null);
                  handleDeletePhoto(selectedPhotoData.id);
                }}
              >
                <Trash2 size={18} color="#EF4444" />
                <Text style={styles.deleteButtonText}>Delete Photo</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Modal>
    </View>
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
    padding: 20,
  },
  upgradeHint: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  upgradeHintText: {
    fontSize: 14,
    color: '#92400E',
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#3B82F6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 32,
    marginBottom: 24,
  },
  emptyStateButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  emptyStateButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  emptyStateButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  photoCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  photoImage: {
    aspectRatio: 3 / 4,
    width: '100%',
  },
  photoPlaceholder: {
    aspectRatio: 3 / 4,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoPlaceholderText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 8,
  },
  photoInfo: {
    padding: 12,
  },
  photoDate: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 4,
  },
  photoWeight: {
    fontSize: 12,
    color: '#6B7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    padding: 20,
  },
  photoModal: {
    backgroundColor: '#1F2937',
    borderRadius: 24,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  photoPreview: {
    aspectRatio: 3 / 4,
    backgroundColor: '#374151',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoPreviewText: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 12,
  },
  photoStats: {
    flexDirection: 'row',
    padding: 20,
    gap: 16,
  },
  photoStat: {
    flex: 1,
    backgroundColor: '#374151',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  photoStatLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  photoStatValue: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#FFFFFF',
  },
  photoNotes: {
    padding: 20,
    paddingTop: 0,
  },
  photoNotesLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#9CA3AF',
    marginBottom: 8,
  },
  photoNotesText: {
    fontSize: 14,
    color: '#D1D5DB',
    lineHeight: 20,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#EF4444',
  },
});
