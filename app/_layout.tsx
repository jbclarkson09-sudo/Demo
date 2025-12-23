import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useRef } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import AsyncStorage from '@react-native-async-storage/async-storage';

import { AuthContextProvider, useAuth } from '@/contexts/AuthContext';
import { UserProvider, useUser } from '@/contexts/UserContext';
import { NotificationProvider } from '@/contexts/NotificationContext';
import { HealthSyncProvider } from '@/contexts/HealthSyncContext';
import { DailyTrackerProvider } from '@/contexts/DailyTrackerContext';
import { ReferralLinkProvider } from '@/contexts/ReferralLinkContext';
import { SubscriptionProvider } from '@/contexts/SubscriptionContext';
import { PRTrackerProvider } from '@/contexts/PRTrackerContext';
import { ProgressPhotoProvider } from '@/contexts/ProgressPhotoContext';
import { SupplementProvider } from '@/contexts/SupplementContext';
import { WeightTrackerProvider } from '@/contexts/WeightTrackerContext';
import { NutritionProvider } from '@/contexts/NutritionContext';
import { DisclaimerProvider } from '@/contexts/DisclaimerContext';
import { DataCorruptionAlert } from '@/components/DataCorruptionAlert';
import { WorkoutLogProvider } from '@/contexts/WorkoutLogContext';
import { ThemeProvider } from '@/contexts/ThemeContext';


SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  const { hasCompletedOnboarding, isLoading: userLoading } = useUser();
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const hasNavigatedRef = useRef(false);

  useEffect(() => {
    if (authLoading || userLoading) {
      return;
    }

    if (hasNavigatedRef.current) {
      return;
    }

    const performRouting = async () => {
      const isAppStartup = !segments[0];
      const currentRoute = segments[0];

      console.log('🧭 ROUTING:', { isAuthenticated, hasCompletedOnboarding, currentRoute: currentRoute || 'STARTUP', username: user?.username });

      if (isAppStartup) {
        hasNavigatedRef.current = true;

        if (!isAuthenticated) {
          console.log('→ Login');
          router.replace('/welcome');
          return;
        }

        const onboardingKey = `@fitness_onboarding_completed_${user!.id}`;
        const profileKey = `@fitness_user_profile_${user!.id}`;
        const [onboardingFlag, profileData] = await Promise.all([
          AsyncStorage.getItem(onboardingKey),
          AsyncStorage.getItem(profileKey)
        ]);

        if (onboardingFlag === 'true' && profileData) {
          console.log('→ Home');
          router.replace('/(tabs)');
        } else {
          console.log('→ Onboarding');
          router.replace('/welcome-intro');
        }
        return;
      }

      if (!isAuthenticated) {
        const publicRoutes = ['welcome', 'signup', 'claim-referral'];
        if (!publicRoutes.includes(currentRoute)) {
          hasNavigatedRef.current = true;
          router.replace('/welcome');
        }
        return;
      }

      if (hasCompletedOnboarding && currentRoute !== '(tabs)') {
        hasNavigatedRef.current = true;
        router.replace('/(tabs)');
        return;
      }

      if (!hasCompletedOnboarding) {
        const onboardingRoutes = ['onboarding', 'referral-program', 'welcome-intro', 'onboarding-complete'];
        if (!onboardingRoutes.includes(currentRoute)) {
          hasNavigatedRef.current = true;
          router.replace('/welcome-intro');
        }
      }
    };

    performRouting();
  }, [isAuthenticated, hasCompletedOnboarding, authLoading, userLoading, segments, router, user]);

  useEffect(() => {
    if (isAuthenticated !== undefined) {
      hasNavigatedRef.current = false;
    }
  }, [isAuthenticated]);

  return (
    <>
      <Stack screenOptions={{ headerBackTitle: "Back" }} initialRouteName="welcome">
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
        <Stack.Screen name="signup" options={{ headerShown: false }} />
        <Stack.Screen name="welcome-intro" options={{ headerShown: false }} />
        <Stack.Screen name="claim-referral" options={{ headerShown: false }} />
        <Stack.Screen name="referral-program" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding-complete" options={{ headerShown: false }} />
        <Stack.Screen name="incremental-onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="about" options={{ headerShown: false }} />
        <Stack.Screen name="subscription-checkout" options={{ presentation: "modal" }} />
        <Stack.Screen name="help-feedback" options={{ presentation: "modal", headerShown: false }} />
        <Stack.Screen name="developer-notes" options={{ presentation: "modal" }} />
        <Stack.Screen name="pr-tracker" options={{ headerShown: false }} />
        <Stack.Screen name="progress-photos" options={{ headerShown: false }} />
        <Stack.Screen name="supplements" options={{ headerShown: false }} />
        <Stack.Screen name="rest-timer" options={{ headerShown: false }} />
        <Stack.Screen name="weight-tracker" options={{ headerShown: false }} />
        <Stack.Screen name="learn-exercises" options={{ headerShown: false }} />
        <Stack.Screen name="edit-goals" options={{ headerShown: false }} />
        <Stack.Screen name="edit-equipment" options={{ headerShown: false }} />
        <Stack.Screen name="edit-profile" options={{ headerShown: false }} />
        <Stack.Screen name="report-problem" options={{ headerShown: false }} />
        <Stack.Screen name="change-username" options={{ headerShown: false }} />
        <Stack.Screen name="change-password" options={{ headerShown: false }} />
        <Stack.Screen name="training-facts" options={{ headerShown: false }} />
        <Stack.Screen name="terms-disclaimer" options={{ headerShown: false }} />
        <Stack.Screen name="workout-history" options={{ headerShown: false }} />
      </Stack>
      <DataCorruptionAlert />
    </>
  );
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ThemeProvider>
          <ReferralLinkProvider>
            <AuthContextProvider>
              <UserProvider>
                <WorkoutLogProvider>
                  <DisclaimerProvider>
                <SubscriptionProvider>
                  <PRTrackerProvider>
                    <ProgressPhotoProvider>
                      <SupplementProvider>
                        <WeightTrackerProvider>
                          <NutritionProvider>
                            <DailyTrackerProvider>
                              <NotificationProvider>
                                <HealthSyncProvider>
                                  <RootLayoutNav />
                                </HealthSyncProvider>
                              </NotificationProvider>
                            </DailyTrackerProvider>
                          </NutritionProvider>
                        </WeightTrackerProvider>
                      </SupplementProvider>
                    </ProgressPhotoProvider>
                  </PRTrackerProvider>
                </SubscriptionProvider>
                  </DisclaimerProvider>
                </WorkoutLogProvider>
              </UserProvider>
            </AuthContextProvider>
          </ReferralLinkProvider>
        </ThemeProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
