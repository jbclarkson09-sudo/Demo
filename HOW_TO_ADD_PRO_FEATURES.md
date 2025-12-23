# How to Add Pro Features - Developer Guide

**Project:** Unnamed Fitness Tracking Demo App

Quick reference guide for implementing new Pro features in the app.

---

## Step 1: Define the Feature in SubscriptionContext

Add your feature to the `ProFeature` type in `contexts/SubscriptionContext.tsx`:

```typescript
export type ProFeature = 
  | 'unlimited_history'
  | 'advanced_analytics'
  | 'your_new_feature'  // Add here
  // ... other features
```

Then add the feature description:

```typescript
const getFeatureDescription = useCallback((feature: ProFeature): string => {
  const descriptions: Record<ProFeature, string> = {
    // ... other descriptions
    your_new_feature: 'Description of what this feature does',
  };
  return descriptions[feature];
}, []);
```

Finally, add it to the feature map in `hasFeature`:

```typescript
const featureMap: Record<ProFeature, boolean> = {
  // ... other features
  your_new_feature: false,  // false = requires Pro
};
```

---

## Step 2: Implement Feature with Gating

### Pattern A: Alert-Based Gating (for buttons/actions)

```typescript
import { useSubscription } from '@/contexts/SubscriptionContext';
import { useRouter } from 'expo-router';

const { hasFeature } = useSubscription();
const router = useRouter();

const handleFeature = () => {
  if (!hasFeature('your_new_feature')) {
    Alert.alert(
      'Pro Feature',
      'This feature requires Pro. Upgrade to unlock!',
      [
        { text: 'Maybe Later', style: 'cancel' },
        { 
          text: 'Upgrade to Pro', 
          onPress: () => router.push('/subscription-checkout')
        },
      ]
    );
    return;
  }
  
  // Your feature logic here
  console.log('Feature is unlocked!');
};
```

---

### Pattern B: Visual Lock Badge (for settings/lists)

```typescript
import { useSubscription } from '@/contexts/SubscriptionContext';
import { Lock } from 'lucide-react-native';

const { hasFeature } = useSubscription();

<TouchableOpacity onPress={handleFeature}>
  <View style={styles.row}>
    <Text style={styles.label}>Feature Name</Text>
    
    {!hasFeature('your_new_feature') && (
      <View style={styles.proLockBadge}>
        <Lock size={10} color="#F59E0B" />
        <Text style={styles.proLockText}>Pro</Text>
      </View>
    )}
  </View>
</TouchableOpacity>

// Styles
const styles = StyleSheet.create({
  proLockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  proLockText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#F59E0B',
  },
});
```

---

### Pattern C: Component-Based Gating (for full screens/sections)

```typescript
import { useSubscription } from '@/contexts/SubscriptionContext';
import LockedFeature from '@/components/LockedFeature';

const { hasFeature } = useSubscription();

if (!hasFeature('your_new_feature')) {
  return (
    <LockedFeature
      title="Advanced Analytics"
      description="Get detailed insights about your progress with charts, trends, and performance analysis."
      variant="card"
    />
  );
}

return (
  // Your feature component here
  <View>
    <Text>Feature Content</Text>
  </View>
);
```

---

### Pattern D: Inline Lock (for compact UI)

```typescript
import { useSubscription } from '@/contexts/SubscriptionContext';
import LockedFeature from '@/components/LockedFeature';

const { hasFeature } = useSubscription();

{!hasFeature('your_new_feature') ? (
  <LockedFeature
    title="Pro Feature"
    description="Upgrade to unlock"
    variant="inline"
  />
) : (
  <YourFeatureComponent />
)}
```

---

### Pattern E: Overlay Lock (for modal/full-screen)

```typescript
import { useSubscription } from '@/contexts/SubscriptionContext';
import LockedFeature from '@/components/LockedFeature';

const { hasFeature } = useSubscription();

<View style={{ flex: 1 }}>
  {/* Your content */}
  <Text>Feature Content</Text>
  
  {!hasFeature('your_new_feature') && (
    <LockedFeature
      title="Unlock This Feature"
      description="Upgrade to Pro to access advanced analytics and insights."
      variant="overlay"
    />
  )}
</View>
```

---

## Step 3: Add to Benefits List

Update `PRO_USER_BENEFITS` array in `contexts/SubscriptionContext.tsx`:

```typescript
export const PRO_USER_BENEFITS = [
  'Unlimited progress history (all-time)',
  'Your new amazing feature',  // Add here
  // ... other benefits
];
```

This will automatically appear in the subscription checkout screen.

---

## Step 4: Update Documentation

Add your feature to `PRO_SUBSCRIPTION_SYSTEM.md`:

```markdown
### 👑 PRO USER BENEFITS

**Your Feature Category**
- Your new feature description
- What it does and why it's valuable
```

---

## Common Use Cases

### History/Data Filtering

```typescript
import { useSubscription } from '@/contexts/SubscriptionContext';

const { filterHistoryBySubscription, getHistoryLimit } = useSubscription();

// Filter data by subscription
const visibleEntries = filterHistoryBySubscription(allEntries);

// Get limit info
const limit = getHistoryLimit();
console.log(`Showing ${limit.isPro ? 'all' : `last ${limit.days} days`}`);
```

---

### Conditional Rendering

```typescript
const { isPro } = useSubscription();

return (
  <View>
    {isPro ? (
      <AdvancedFeature />
    ) : (
      <BasicFeature />
    )}
  </View>
);
```

---

### Feature Availability Check

```typescript
const { hasFeature, getFeatureDescription } = useSubscription();

const isAvailable = hasFeature('advanced_analytics');
const description = getFeatureDescription('advanced_analytics');

console.log(`Feature available: ${isAvailable}`);
console.log(`Description: ${description}`);
```

---

## Best Practices

### ✅ DO:
- Always provide clear value proposition in upgrade prompts
- Use graceful degradation (show simplified version to free users)
- Make upgrade prompts dismissible with "Maybe Later"
- Show Pro badge for Pro users to acknowledge their support
- Test both free and pro experiences thoroughly

### ❌ DON'T:
- Block core functionality behind Pro
- Use aggressive or manipulative upgrade prompts
- Gate essential health/safety features
- Remove features users previously had
- Show too many upgrade prompts in one session

---

## Testing Your Implementation

### Test as Free User:
```typescript
// In your test, set profile.subscriptionTier = 'free'
// Verify:
1. Feature shows lock indicator
2. Clicking shows upgrade prompt
3. "Maybe Later" dismisses gracefully
4. No crashes or errors
```

### Test as Pro User:
```typescript
// Set profile.subscriptionTier = 'pro'
// Set profile.subscriptionExpiresAt to future date
// Verify:
1. Feature is fully accessible
2. No lock indicators show
3. Pro badge displays where expected
4. All functionality works
```

### Test Expiration:
```typescript
// Set profile.subscriptionExpiresAt to past date
// Verify:
1. User reverts to free tier behavior
2. Features lock gracefully
3. No data loss occurs
4. Upgrade prompt appears
```

---

## Example: Adding Progress Photos Feature

### 1. Define Feature
```typescript
// In SubscriptionContext.tsx
export type ProFeature = 
  | 'progress_photos'  // Added
  | ... other features
```

### 2. Implement Screen
```typescript
// In app/(tabs)/progress-photos.tsx
import { useSubscription } from '@/contexts/SubscriptionContext';
import LockedFeature from '@/components/LockedFeature';

export default function ProgressPhotosScreen() {
  const { hasFeature } = useSubscription();

  if (!hasFeature('progress_photos')) {
    return (
      <LockedFeature
        title="Progress Photos"
        description="Track your visual transformation with before/after photo comparisons and timeline view."
        variant="card"
      />
    );
  }

  return (
    <View>
      {/* Your photos feature here */}
    </View>
  );
}
```

### 3. Add to Benefits
```typescript
export const PRO_USER_BENEFITS = [
  'Progress photo tracking with timeline',  // Added
  ... other benefits
];
```

### 4. Add Navigation Button in Settings
```typescript
<TouchableOpacity 
  style={styles.settingRow}
  onPress={() => {
    if (!hasFeature('progress_photos')) {
      Alert.alert(
        'Pro Feature',
        'Progress photos require Pro. Track your transformation with unlimited photo storage!',
        [
          { text: 'Maybe Later', style: 'cancel' },
          { text: 'Upgrade to Pro', onPress: handleUpgradeToPro },
        ]
      );
    } else {
      router.push('/progress-photos');
    }
  }}
>
  <View style={styles.settingLeft}>
    <Camera size={20} color="#8B5CF6" />
    <Text>Progress Photos</Text>
    {!hasFeature('progress_photos') && (
      <ProLockBadge />
    )}
  </View>
</TouchableOpacity>
```

Done! Your feature is now properly gated and documented.

---

## Questions?

- Check `contexts/SubscriptionContext.tsx` for available features
- See `components/LockedFeature.tsx` for UI component options
- Review `app/(tabs)/settings.tsx` for implementation examples
- Read `PRO_SUBSCRIPTION_SYSTEM.md` for system overview

Happy coding! 🚀
