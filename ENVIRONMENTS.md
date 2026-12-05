# Multi-Environment Setup Guide

This project supports three environments: **test**, **qa**, and **prod**. Each environment uses a separate Firebase project and can be installed side-by-side on a device.

## Overview

| Environment | App ID | App Name | Firebase Project | Status |
|-------------|--------|----------|------------------|--------|
| **prod** | `com.positivekonnections.app` | Positive Konnections | `positive-konnections-42d8a` | ✅ Active |
| **qa** | `com.positivekonnections.app.qa` | PK QA | `positive-konnections-qa` | ⚠️ Needs config |
| **test** | `com.positivekonnections.app.test` | PK Test | `positive-konnections-test` | ⚠️ Needs config |

## Initial Setup

### 1. Firebase Projects Setup

For **test** and **qa** environments, you need to:

1. **Create Firebase projects** (if not already created):
   - Test: `positive-konnections-test`
   - QA: `positive-konnections-qa`

2. **Enable required Firebase services** in each project:
   - Authentication (Email/Password, Google Sign-In)
   - Cloud Firestore
   - Cloud Storage
   - Cloud Functions
   - Cloud Messaging (FCM)
   - Analytics (optional)

3. **Copy Firestore rules and indexes** from prod:
   ```bash
   firebase use test
   firebase deploy --only firestore:rules
   firebase deploy --only firestore:indexes
   
   firebase use qa
   firebase deploy --only firestore:rules
   firebase deploy --only firestore:indexes
   ```

### 2. Android Configuration (google-services.json)

Each environment needs its own `google-services.json` file:

#### For TEST environment:
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select `positive-konnections-test` project
3. Click gear icon → **Project settings**
4. Scroll to **Your apps** section
5. If no Android app exists:
   - Click **Add app** → **Android**
   - Package name: `com.positivekonnections.app.test`
   - App nickname: `PK Test Android`
   - Register the app
6. Download `google-services.json`
7. Replace `/workspace/android/app/src/test/google-services.json` with the downloaded file

#### For QA environment:
1. Follow same steps as TEST
2. Use package name: `com.positivekonnections.app.qa`
3. Replace `/workspace/android/app/src/qa/google-services.json`

#### For PROD environment:
✅ Already configured at `/workspace/android/app/src/prod/google-services.json`

### 3. Web/Angular Configuration

Each environment has a TypeScript config file in `src/environments/`:

- `environment.test.ts` - Test environment
- `environment.qa.ts` - QA environment  
- `environment.prod.ts` - Production environment
- `environment.ts` - Default (points to test for local dev)

**To configure test/qa environments:**

1. Get Firebase web config:
   ```bash
   # For test
   firebase use test
   firebase apps:sdkconfig web
   
   # For qa
   firebase use qa
   firebase apps:sdkconfig web
   ```

2. Update the respective environment file with:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`
   - `measurementId`

3. Get FCM VAPID key (for web push notifications):
   - Firebase Console → Project Settings → Cloud Messaging
   - Under **Web Push certificates**, generate or use existing key
   - Update `fcmVapidKey` in the environment file

**⚠️ SECURITY NOTE:**
- The `serverKey` field in environment files should **NOT** be in client code
- It's currently present for backward compatibility with prod
- For new environments, store it as a secret in Firebase Functions or backend
- See `functions/src/index.ts` for proper backend usage

## Building and Running

### Web/Development Server

```bash
# Test environment (default for local dev)
npm start
# or explicitly:
ng serve --configuration=test

# QA environment
ng serve --configuration=qa

# Production environment
ng serve --configuration=production
```

### Web Production Builds

```bash
# Test
ng build --configuration=test

# QA
ng build --configuration=qa

# Production
ng build --configuration=production
```

### Android Builds

The Android build uses product flavors that automatically select the correct `google-services.json`:

#### Debug builds (for testing):
```bash
# Build web assets first
ng build --configuration=test
# or: ng build --configuration=qa
# or: ng build --configuration=production

# Sync to Android
npx cap sync android --config capacitor.config.test.ts
# or: npx cap sync android --config capacitor.config.qa.ts
# or: npx cap sync android --config capacitor.config.prod.ts

# Open in Android Studio
npx cap open android

# In Android Studio, select build variant:
# - testDebug (for test environment)
# - qaDebug (for QA environment)
# - prodDebug (for production environment)
```

#### Release builds (for distribution):
```bash
# Build web assets
ng build --configuration=production

# Sync to Android  
npx cap sync android --config capacitor.config.prod.ts

# Build release APK/AAB using Gradle:
cd android
./gradlew assembleRelease         # For APK
# or
./gradlew bundleRelease            # For AAB (Play Store)

# Output locations:
# Test: android/app/build/outputs/apk/test/release/app-test-release.apk
# QA: android/app/build/outputs/apk/qa/release/app-qa-release.apk  
# Prod: android/app/build/outputs/apk/prod/release/app-prod-release.apk
```

**Build variant combinations:**
- `testDebug`, `testRelease`
- `qaDebug`, `qaRelease`
- `prodDebug`, `prodRelease`

### Complete Build Script Examples

**For TEST environment:**
```bash
npm run build -- --configuration=test
npx cap sync android --config capacitor.config.test.ts
cd android && ./gradlew assembleTestRelease
```

**For QA environment:**
```bash
npm run build -- --configuration=qa
npx cap sync android --config capacitor.config.qa.ts
cd android && ./gradlew assembleQaRelease
```

**For PROD environment (unchanged from before):**
```bash
npm run build -- --configuration=production
npx cap sync android --config capacitor.config.prod.ts
cd android && ./gradlew assembleProdRelease
```

## Firebase Functions & Backend

The `functions/` directory contains Cloud Functions source code for all environments.

### Switching Firebase Projects

Use Firebase CLI aliases defined in `.firebaserc`:

```bash
# View current project
firebase use

# Switch to test
firebase use test

# Switch to qa  
firebase use qa

# Switch to prod (default)
firebase use prod
```

### Deploying Functions

**⚠️ IMPORTANT:** Always verify you're on the correct project before deploying!

```bash
# Check current project
firebase use

# Deploy functions to current project
cd functions
npm run build
cd ..
firebase deploy --only functions

# Or deploy specific function
firebase deploy --only functions:peekayChat
```

**Recommended workflow:**
```bash
# Deploy to test first
firebase use test
firebase deploy --only functions

# Test thoroughly, then deploy to QA
firebase use qa  
firebase deploy --only functions

# Finally deploy to production
firebase use prod
firebase deploy --only functions
```

### Environment Variables for Functions

Functions may need environment-specific configuration:

```bash
# Set secrets (e.g., OpenAI API key)
firebase use test
firebase functions:secrets:set OPENAI_API_KEY

firebase use qa
firebase functions:secrets:set OPENAI_API_KEY

# Production already has secrets configured
```

### Functions Source Location

All Cloud Functions source code is in:
- **Source:** `functions/src/index.ts` (main entry)
- **AI/RAG:** `functions/src/ai.ts` (Genkit, OpenAI, retrieval)

Key functions deployed to prod:
- `processSignUp` - Sets custom claims on new user accounts
- `peekayChat` - RAG-backed AI chat with OpenAI
- `onPostWrite` - Indexes intervention curriculum into `knowledge_index`
- `indexAllPosts` - Admin-only callable to backfill post indexing
- `validateAiResponse` - Scores workbook reflection quality
- `generateHeroAvatar` - Generates hero avatar images

## Firestore Rules & Indexes

Managed in root directory:
- **Rules:** `firestore.rules`
- **Indexes:** `firestore.indexes.json`

Deploy separately or with functions:

```bash
firebase use test
firebase deploy --only firestore:rules,firestore:indexes

firebase use qa
firebase deploy --only firestore:rules,firestore:indexes

# Production (careful!)
firebase use prod
firebase deploy --only firestore:rules,firestore:indexes
```

## Environment Verification

After setup, verify each environment:

1. **Firebase Console:** Check all services are enabled
2. **Web build:** Confirm it builds without errors
3. **Android build:** Confirm all flavors build in Android Studio
4. **Install test:** Install test, qa, prod APKs side-by-side
5. **Sign-in test:** Verify authentication works in each environment
6. **Functions:** Test AI chat and other callable functions

## Troubleshooting

### "google-services.json not found"
- Ensure you've replaced the placeholder files in `android/app/src/{test,qa}/`
- Check the package name matches the Firebase app registration

### Wrong Firebase project during development
- Run `firebase use <alias>` to switch projects
- Check `.firebaserc` for available aliases

### Build fails with environment errors
- Verify all PLACEHOLDER values are replaced in environment files
- Check `angular.json` has correct fileReplacements

### Functions deploy to wrong project
- Always run `firebase use` first to verify current project
- Consider aliasing commands: `alias fb-test='firebase use test'`

### Side-by-side installation not working
- Confirm each flavor has unique `applicationId` in `build.gradle`
- Check Android manifest doesn't have hardcoded package names

## Security Notes

1. **Never commit secrets** to git:
   - FCM server keys (`serverKey`)
   - API keys that have write access
   - Service account credentials

2. **Use Firebase secrets** for sensitive values:
   ```bash
   firebase functions:secrets:set SECRET_NAME
   ```

3. **Signing credentials:** The release signing config in `android/app/build.gradle` contains hardcoded credentials. For production:
   - Move to `gradle.properties` (not committed)
   - Or use environment variables
   - Or use Android Studio's signing configuration

4. **Environment files:** While `apiKey` and `appId` are safe to commit (they're public in the app), avoid committing:
   - Server/admin keys
   - Private API keys for third-party services

## Production Safeguards

The **prod** environment must remain stable:
- All changes tested in test → qa first
- Functions deployed during low-traffic periods
- Database migrations tested in test/qa
- Always have rollback plan ready

## Need Help?

- **Firebase Setup:** [Firebase Documentation](https://firebase.google.com/docs)
- **Capacitor Config:** [Capacitor Documentation](https://capacitorjs.com/docs/config)
- **Angular Environments:** [Angular Environments Guide](https://angular.io/guide/build#configuring-application-environments)
- **Android Product Flavors:** [Android Developer Guide](https://developer.android.com/studio/build/build-variants)
