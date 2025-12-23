import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { ProgressPhoto, ProgressPhotoComparison } from '@/types/progressPhoto';
import { useAuth } from './AuthContext';
import { useSubscription } from './SubscriptionContext';

const PROGRESS_PHOTO_KEY_PREFIX = '@fitness_progress_photos_';

export const [ProgressPhotoProvider, useProgressPhotos] = createContextHook(() => {
  const { user } = useAuth();
  const { isPro, filterHistoryBySubscription } = useSubscription();
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const getUserStorageKey = useCallback((): string => {
    if (!user) return `${PROGRESS_PHOTO_KEY_PREFIX}guest`;
    return `${PROGRESS_PHOTO_KEY_PREFIX}${user.id}`;
  }, [user]);

  const loadPhotos = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    try {
      const storageKey = getUserStorageKey();
      const data = await AsyncStorage.getItem(storageKey);
      
      if (data) {
        const parsed = JSON.parse(data);
        setPhotos(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      console.error('Error loading progress photos:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, getUserStorageKey]);

  useEffect(() => {
    loadPhotos();
  }, [loadPhotos]);

  const savePhotos = useCallback(async (newPhotos: ProgressPhoto[]) => {
    if (!user) return;

    try {
      const storageKey = getUserStorageKey();
      await AsyncStorage.setItem(storageKey, JSON.stringify(newPhotos));
      setPhotos(newPhotos);
    } catch (error) {
      console.error('Error saving progress photos:', error);
    }
  }, [user, getUserStorageKey]);

  const addPhoto = useCallback(async (photo: Omit<ProgressPhoto, 'id' | 'date'>) => {
    if (!user) return;

    const newPhoto: ProgressPhoto = {
      ...photo,
      id: `photo_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      date: new Date().toISOString(),
    };

    const updatedPhotos = [newPhoto, ...photos].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    await savePhotos(updatedPhotos);
  }, [user, photos, savePhotos]);

  const deletePhoto = useCallback(async (photoId: string) => {
    if (!user) return;

    const updatedPhotos = photos.filter(photo => photo.id !== photoId);
    await savePhotos(updatedPhotos);
  }, [user, photos, savePhotos]);

  const updatePhoto = useCallback(async (photoId: string, updates: Partial<ProgressPhoto>) => {
    if (!user) return;

    const updatedPhotos = photos.map(photo => 
      photo.id === photoId ? { ...photo, ...updates } : photo
    );
    await savePhotos(updatedPhotos);
  }, [user, photos, savePhotos]);

  const getFilteredPhotos = useCallback((): ProgressPhoto[] => {
    if (isPro) return photos;
    return filterHistoryBySubscription(photos);
  }, [photos, isPro, filterHistoryBySubscription]);

  const getComparison = useCallback((beforeId: string, afterId: string): ProgressPhotoComparison | null => {
    const before = photos.find(p => p.id === beforeId);
    const after = photos.find(p => p.id === afterId);

    if (!before || !after) return null;

    const beforeDate = new Date(before.date);
    const afterDate = new Date(after.date);
    const daysBetween = Math.floor((afterDate.getTime() - beforeDate.getTime()) / (1000 * 60 * 60 * 24));

    return {
      before,
      after,
      daysBetween,
      weightDifference: before.weight && after.weight ? after.weight - before.weight : undefined,
      bodyfatDifference: before.bodyfat && after.bodyfat ? after.bodyfat - before.bodyfat : undefined,
    };
  }, [photos]);

  return useMemo(() => ({
    photos: getFilteredPhotos(),
    allPhotos: photos,
    isLoading,
    addPhoto,
    deletePhoto,
    updatePhoto,
    getComparison,
    loadPhotos,
  }), [
    getFilteredPhotos,
    photos,
    isLoading,
    addPhoto,
    deletePhoto,
    updatePhoto,
    getComparison,
    loadPhotos,
  ]);
});
