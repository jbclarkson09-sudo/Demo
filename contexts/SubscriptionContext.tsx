import createContextHook from '@nkzw/create-context-hook';
import { useUser } from './UserContext';
import { useMemo, useCallback } from 'react';

export type ProFeature = 
  | 'unlimited_history'
  | 'advanced_analytics'
  | 'progress_photos'
  | 'rest_timer'
  | 'custom_themes'
  | 'cloud_sync'
  | 'ai_coaching'
  | 'export_data'
  | 'no_ads'
  | 'priority_support'
  | 'early_access';

export interface SubscriptionFeatures {
  workouts: {
    access: boolean;
    customPlans: boolean;
    aiRecommendations: boolean;
  };
  nutrition: {
    basicTracking: boolean;
    advancedAnalytics: boolean;
    mealPlans: boolean;
  };
  progress: {
    basicTracking: boolean;
    unlimitedHistory: boolean;
    advancedCharts: boolean;
    photoComparison: boolean;
  };
  tracking: {
    basicLogs: boolean;
    prTracker: boolean;
    restTimer: boolean;
  };
  customization: {
    defaultTheme: boolean;
    customThemes: boolean;
    darkMode: boolean;
  };
  data: {
    localStorage: boolean;
    cloudSync: boolean;
    exportData: boolean;
  };
  support: {
    communitySupport: boolean;
    prioritySupport: boolean;
  };
}

export const FREE_USER_BENEFITS = [
  'Full access to all workout plans',
  'Complete nutrition tracking',
  'Body stats and weight tracking',
  'Last 30 days of progress history',
  'Basic progress analytics',
  'Data export (your data, your right)',
  'Daily devotional and motivation',
  'One default theme',
  'Equipment editing and customization',
  'Workout plan generation',
  'Daily tracking and logging',
];

export const PRO_USER_BENEFITS = [
  'Unlimited progress history (all-time)',
  'Personal Records (PR) tracker',
  'Progress photo tracking with timeline',
  'Smart adaptive rest timer',
  'Supplement tracker with reminders',
  'Advanced analytics (coming soon)',
  'Premium workout programs (coming soon)',
  'AI coaching feedback (coming soon)',
  'Custom theme options (coming soon)',
  'Cloud sync across devices (coming soon)',
  'No ads or interruptions',
  'Priority customer support',
  'Early access to new features',
];

const FREE_HISTORY_DAYS = 30;

export const [SubscriptionProvider, useSubscription] = createContextHook(() => {
  const { profile, isPro } = useUser();

  const features: SubscriptionFeatures = useMemo(() => {
    if (isPro) {
      return {
        workouts: {
          access: true,
          customPlans: true,
          aiRecommendations: true,
        },
        nutrition: {
          basicTracking: true,
          advancedAnalytics: true,
          mealPlans: true,
        },
        progress: {
          basicTracking: true,
          unlimitedHistory: true,
          advancedCharts: true,
          photoComparison: true,
        },
        tracking: {
          basicLogs: true,
          prTracker: true,
          restTimer: true,
        },
        customization: {
          defaultTheme: true,
          customThemes: true,
          darkMode: true,
        },
        data: {
          localStorage: true,
          cloudSync: true,
          exportData: true,
        },
        support: {
          communitySupport: true,
          prioritySupport: true,
        },
      };
    }

    return {
      workouts: {
        access: true,
        customPlans: false,
        aiRecommendations: false,
      },
      nutrition: {
        basicTracking: true,
        advancedAnalytics: false,
        mealPlans: false,
      },
      progress: {
        basicTracking: true,
        unlimitedHistory: false,
        advancedCharts: false,
        photoComparison: false,
      },
      tracking: {
        basicLogs: true,
        prTracker: false,
        restTimer: false,
      },
      customization: {
        defaultTheme: true,
        customThemes: false,
        darkMode: false,
      },
      data: {
        localStorage: true,
        cloudSync: false,
        exportData: true,
      },
      support: {
        communitySupport: true,
        prioritySupport: false,
      },
    };
  }, [isPro]);

  const hasFeature = useCallback((feature: ProFeature): boolean => {
    if (isPro) return true;

    const featureMap: Record<ProFeature, boolean> = {
      unlimited_history: false,
      advanced_analytics: false,
      progress_photos: false,
      rest_timer: false,
      custom_themes: false,
      cloud_sync: false,
      ai_coaching: false,
      export_data: true,
      no_ads: false,
      priority_support: false,
      early_access: false,
    };

    return featureMap[feature] || false;
  }, [isPro]);

  const filterHistoryBySubscription = useCallback(<T extends { date: string }>(items: T[]): T[] => {
    if (isPro) return items;

    const now = new Date();
    const cutoffDate = new Date(now.getTime() - FREE_HISTORY_DAYS * 24 * 60 * 60 * 1000);
    
    return items.filter(item => {
      const itemDate = new Date(item.date);
      return itemDate >= cutoffDate;
    });
  }, [isPro]);

  const getHistoryLimit = useCallback((): { isPro: boolean; days: number | null } => {
    return {
      isPro,
      days: isPro ? null : FREE_HISTORY_DAYS,
    };
  }, [isPro]);

  const getFeatureDescription = useCallback((feature: ProFeature): string => {
    const descriptions: Record<ProFeature, string> = {
      unlimited_history: 'Access all your progress history without time limits',
      advanced_analytics: 'View detailed charts, trends, and insights about your progress',
      progress_photos: 'Track visual progress with before/after photo comparisons',
      rest_timer: 'Smart rest timer that adapts to your workout intensity',
      custom_themes: 'Personalize your app with custom color themes and dark mode',
      cloud_sync: 'Sync your data across multiple devices seamlessly',
      ai_coaching: 'Get personalized workout and nutrition recommendations',
      export_data: 'Export your data as CSV or PDF for external analysis',
      no_ads: 'Enjoy an uninterrupted, ad-free experience',
      priority_support: 'Get help faster with priority customer support',
      early_access: 'Be the first to try new features before public release',
    };

    return descriptions[feature] || 'Unlock this feature with Pro';
  }, []);

  const subscriptionStatus = useMemo(() => {
    if (!profile) {
      return {
        tier: 'free' as const,
        isActive: false,
        expiresAt: null,
        daysRemaining: null,
      };
    }

    const isActive = isPro;
    const expiresAt = profile.subscriptionExpiresAt || null;
    let daysRemaining: number | null = null;

    if (expiresAt && isActive) {
      const now = new Date();
      const expiry = new Date(expiresAt);
      const diff = expiry.getTime() - now.getTime();
      daysRemaining = Math.ceil(diff / (1000 * 60 * 60 * 24));
    }

    return {
      tier: profile.subscriptionTier,
      isActive,
      expiresAt,
      daysRemaining,
    };
  }, [profile, isPro]);

  return useMemo(() => ({
    isPro,
    features,
    hasFeature,
    filterHistoryBySubscription,
    getHistoryLimit,
    getFeatureDescription,
    subscriptionStatus,
    freeHistoryDays: FREE_HISTORY_DAYS,
  }), [
    isPro,
    features,
    hasFeature,
    filterHistoryBySubscription,
    getHistoryLimit,
    getFeatureDescription,
    subscriptionStatus,
  ]);
});
