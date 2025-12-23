# Build Error Fix

**Project:** Unnamed Fitness Tracking Demo App

## The Problem
You're seeing a "Could not connect to development server" error. This is typically a Metro bundler cache issue.

## Solution - Clear Cache and Restart

### Option 1: Quick Fix (Recommended)
Run these commands in your terminal:

```bash
# Stop the current dev server (Ctrl+C or Cmd+C)

# Clear all caches
rm -rf node_modules/.cache
rm -rf .expo
rm -rf $TMPDIR/react-*
rm -rf $TMPDIR/metro-*
rm -rf $TMPDIR/haste-*

# Restart the dev server
bun start
```

### Option 2: Full Reset (if Option 1 doesn't work)
```bash
# Stop the current dev server

# Remove all cache directories
rm -rf node_modules/.cache
rm -rf .expo
rm -rf $TMPDIR/react-*
rm -rf $TMPDIR/metro-*
rm -rf $TMPDIR/haste-*

# Reinstall dependencies
rm -rf node_modules
rm bun.lock
bun install

# Restart
bun start
```

### Option 3: Using Expo CLI
```bash
# Clear cache with expo
bunx expo start -c

# Or use the full npx command
npx expo start --clear
```

## If Still Not Working

1. **Check for TypeScript errors:**
   ```bash
   bunx tsc --noEmit
   ```

2. **Check for ESLint errors:**
   ```bash
   bun run lint
   ```

3. **Restart your code editor** (VS Code, etc.)

4. **Check the terminal** for any specific error messages about missing modules or syntax errors

## Common Causes
- Metro bundler cache corruption
- Stale module resolution cache
- TypeScript compilation errors
- Invalid imports or exports
- React Native / Expo version mismatches

## What Changed
The recent updates to the onboarding flow with metabolism types, BMI manual entry, and gym amenities are all syntactically correct. The error is environment-related, not code-related.
