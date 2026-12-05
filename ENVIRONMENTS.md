# Multi-Environment Setup Guide

This project supports three environments: **pktest**, **pkqa**, and **prod**. Each environment uses a separate Firebase project and can be installed side-by-side on a device.

## Overview

| Environment | Flavor | App ID | App Name | Firebase Project | Status |
|-------------|--------|--------|----------|------------------|--------|
| **prod** (default) | `prod` | `com.positivekonnections.app` | Positive Konnections | `positive-konnections-42d8a` | ✅ Active |
| **pkqa** | `pkqa` | `com.positivekonnections.app.qa` | PKqa | `positive-konnections-qa` | ⚠️ Needs config |
| **pktest** | `pktest` | `com.positivekonnections.app.test` | PKTest | `positive-konnections-test` | ⚠️ Needs config |

**Note:** Prod is the default build target. Plain `npm start` or `npm run build` without flags builds production.

## Project Structure

```
config/env/           # Per-environment config files (JSON)
├── prod.json         # Production config (active)
├── pktest.json       # Test config (placeholders)
└── pkqa.json         # QA config (placeholders)

src/environments/     # Angular environment files (TypeScript)
├── environment.ts    # Default - points to PROD
├── environment.prod.ts
├── environment.test.ts
└── environment.qa.ts

android/app/src/      # Android flavor-specific files
├── prod/google-services.json
├── pktest/google-services.json (placeholder)
└── pkqa/google-services.json (placeholder)

capacitor.config.*.ts # Environment-specific Capacitor configs
.firebaserc           # Firebase CLI project aliases
```

## Initial Setup

### 1. Firebase Projects Setup

For **pktest** and **pkqa** environments, you need to:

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
   firebase use pktest
   firebase deploy --only firestore:rules
   firebase deploy --only firestore:indexes
   
   firebase use pkqa
   firebase deploy --only firestore:rules
   firebase deploy --only firestore:indexes
   ```

### 2. Android Configuration (google-services.json)

Each environment needs its own `google-services.json` file:

#### For PKTest environment:
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select `positive-konnections-test` project
3. Click gear icon → **Project settings**
4. Scroll to **Your apps** section
5. If no Android app exists:
   - Click **Add app** → **Android**
   - Package name: `com.positivekonnections.app.test`
   - App nickname: `PKTest Android`
   - Register the app
6. Download `google-services.json`
7. Replace `android/app/src/pktest/google-services.json` with the downloaded file

#### For PKqa environment:
1. Follow same steps as PKTest
2. Use package name: `com.positivekonnections.app.qa`
3. Replace `android/app/src/pkqa/google-services.json`

#### For PROD environment:
✅ Already configured at `android/app/src/prod/google-services.json`

### 3. Environment Config Files

Update the JSON config files in `config/env/`:

#### For pktest.json:
```bash
# Get Firebase web config
firebase use pktest
firebase apps:sdkconfig web

# Update config/env/pktest.json with the values
```

Replace the PLACEHOLDER values in `config/env/pktest.json`:
- `firebase.apiKey`
- `firebase.messagingSenderId`
- `firebase.appId`
- `firebase.measurementId`
- `fcm.vapidKey` (from Firebase Console → Cloud Messaging → Web Push certificates)

#### For pkqa.json:
Follow the same process, using the `pkqa` Firebase project.

**Security Note:** The values in these config files are safe to commit (Firebase web config is public by design). Do NOT commit:
- `serverKey` (FCM server key) - belongs in backend/Functions
- Service account credentials
- Private API keys for third-party services

## Building and Running

### Local Development (Web)

```bash
# Production (default)
npm start
npm run build

# PKTest
ng serve --configuration=test
ng build --configuration=test

# PKqa
ng serve --configuration=qa
ng build --configuration=qa
```

### Android Builds (Local)

```bash
# 1. Build web assets
npm run build --configuration=production  # or test, qa

# 2. Sync to Android
npx cap sync android --config capacitor.config.prod.ts
# or: capacitor.config.test.ts, capacitor.config.qa.ts

# 3. Build in Android Studio
npx cap open android
# Select build variant: prodRelease, pktestDebug, pkqaDebug, etc.

# Or build via Gradle:
cd android
./gradlew assembleProdRelease     # Production APK
./gradlew bundleProdRelease        # Production AAB
./gradlew assemblePktestDebug      # PKTest debug APK
./gradlew assemblePkqaDebug        # PKqa debug APK
```

## CI/CD - GitHub Actions

### Automated Builds

The project includes a GitHub Actions workflow (`.github/workflows/build-android.yml`) that automatically builds APKs/AABs:

**Triggers:**
- Push to `main`, `develop`, or `cursor/**` branches
- Pull requests to `main` or `develop`
- Manual dispatch (workflow_dispatch)
- Release creation (builds and attaches to release)

**What it builds:**
- **prod**: Release APK + AAB (signed if secrets configured)
- **pktest**: Debug APK
- **pkqa**: Debug APK

**Artifacts:** Available in GitHub Actions runs for 30 days.

### Required GitHub Secrets

Configure these in **Settings → Secrets and variables → Actions**:

#### Essential (for release signing):

| Secret Name | Description | How to get |
|-------------|-------------|------------|
| `SIGNING_KEYSTORE` | Base64-encoded JKS keystore | `base64 -w 0 path/to/keystore.jks` |
| `SIGNING_STORE_PASSWORD` | Keystore password | From your keystore |
| `SIGNING_KEY_ALIAS` | Key alias | From your keystore |
| `SIGNING_KEY_PASSWORD` | Key password | From your keystore |

#### Optional (for real Firebase configs in CI):

| Secret Name | Description | How to get |
|-------------|-------------|------------|
| `GOOGLE_SERVICES_PROD` | Base64 prod `google-services.json` | `base64 -w 0 android/app/src/prod/google-services.json` |
| `GOOGLE_SERVICES_PKTEST` | Base64 test `google-services.json` | `base64 -w 0 path/to/test/google-services.json` |
| `GOOGLE_SERVICES_PKQA` | Base64 QA `google-services.json` | `base64 -w 0 path/to/qa/google-services.json` |

**Notes:**
- If signing secrets are not configured, debug signing is used (CI builds succeed but APKs are debug-signed)
- If `GOOGLE_SERVICES_*` secrets are not configured, placeholder files from repo are used
- PKTest and PKqa always build as debug APKs (no signing needed)
- Production builds as release APK/AAB only when signing secrets exist

### Setting Up Secrets

```bash
# Example: Set signing keystore
base64 -w 0 path/to/your-keystore.jks | pbcopy
# Then paste into GitHub → Settings → Secrets → New secret

# Example: Set google-services.json
base64 -w 0 android/app/src/prod/google-services.json | pbcopy
# Then paste into GitHub → Settings → Secrets → New secret
```

### Manual Workflow Dispatch

Go to **Actions → Build Android APKs → Run workflow** and optionally select an environment (or build all).

### Download Built APKs

After a workflow run:
1. Go to the workflow run page
2. Scroll to **Artifacts** section
3. Download:
   - `apk-prod` - Production APK (and AAB if release)
   - `apk-pktest` - PKTest debug APK
   - `apk-pkqa` - PKqa debug APK

### Release Workflow

When you create a GitHub Release:
1. Tag format: `v1.0.0`
2. Workflow automatically builds all APKs/AABs
3. Artifacts are attached to the release
4. Users can download directly from the release page

## Firebase Functions & Backend

The `functions/` directory contains Cloud Functions source code for all environments.

### Switching Firebase Projects

Use Firebase CLI aliases defined in `.firebaserc`:

```bash
# View current project
firebase use

# Switch environments
firebase use prod     # default: positive-konnections-42d8a
firebase use pktest   # positive-konnections-test
firebase use pkqa     # positive-konnections-qa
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
firebase use pktest
firebase deploy --only functions

# Test thoroughly, then deploy to QA
firebase use pkqa  
firebase deploy --only functions

# Finally deploy to production
firebase use prod
firebase deploy --only functions
```

### Environment Variables for Functions

Functions may need environment-specific configuration:

```bash
# Set secrets (e.g., OpenAI API key)
firebase use pktest
firebase functions:secrets:set OPENAI_API_KEY

firebase use pkqa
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
firebase use pktest
firebase deploy --only firestore:rules,firestore:indexes

firebase use pkqa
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
4. **Install test:** Install pktest, pkqa, prod APKs side-by-side
5. **Sign-in test:** Verify authentication works in each environment
6. **Functions:** Test AI chat and other callable functions

## Troubleshooting

### "google-services.json not found"
- Ensure you've replaced the placeholder files in `android/app/src/{pktest,pkqa}/`
- Check the package name matches the Firebase app registration

### Wrong Firebase project during development
- Run `firebase use <alias>` to switch projects
- Check `.firebaserc` for available aliases

### Build fails with environment errors
- Verify all PLACEHOLDER values are replaced in config files
- Check `angular.json` has correct fileReplacements

### Functions deploy to wrong project
- Always run `firebase use` first to verify current project
- Consider aliasing commands: `alias fb-test='firebase use pktest'`

### Side-by-side installation not working
- Confirm each flavor has unique `applicationId` in `build.gradle`
- Check Android manifest doesn't have hardcoded package names

### CI build fails
- Check GitHub Actions logs for specific errors
- Verify secrets are configured correctly (base64 encoded, no newlines)
- For signing issues, confirm keystore secret is valid base64

### Angular build errors (pre-existing issues)
If you encounter errors like "Component X is standalone, and cannot be declared in an NgModule":
- These are pre-existing issues in the codebase
- Need to be fixed by either:
  - Converting the component to non-standalone, or
  - Importing it instead of declaring it in the module
- See Angular documentation: https://angular.io/guide/standalone-components

## Security Notes

1. **Never commit secrets** to git:
   - FCM server keys (`serverKey`)
   - API keys that have write access
   - Service account credentials
   - Signing keystores

2. **Use Firebase secrets** for sensitive values in Functions:
   ```bash
   firebase functions:secrets:set SECRET_NAME
   ```

3. **Use GitHub Secrets** for CI/CD sensitive values

4. **Config files in `config/env/*.json`:**
   - Safe to commit (Firebase web config is public)
   - Used for build-time configuration
   - Easy to update when creating new Firebase projects

5. **Signing credentials:** 
   - For local development: Can use the existing keystore in `android/app/`
   - For CI/CD: Store as GitHub Secret (base64 encoded)
   - For production: Consider using Android Studio's signing configuration UI

## Production Safeguards

The **prod** environment must remain stable:
- All changes tested in pktest → pkqa first
- Functions deployed during low-traffic periods
- Database migrations tested in test/qa
- Always have rollback plan ready
- **Prod is the default:** Plain builds without flags produce production

## Commands Quick Reference

```bash
# Web Development
npm start                              # Prod (default)
ng serve --configuration=test          # PKTest
ng serve --configuration=qa            # PKqa

# Web Build
npm run build                          # Prod (default)
npm run build -- --configuration=test  # PKTest
npm run build -- --configuration=qa    # PKqa

# Android Sync
npx cap sync android --config capacitor.config.prod.ts
npx cap sync android --config capacitor.config.test.ts
npx cap sync android --config capacitor.config.qa.ts

# Android Build (after sync)
cd android
./gradlew assembleProdRelease     # Prod release APK
./gradlew bundleProdRelease        # Prod AAB (Play Store)
./gradlew assemblePktestDebug      # PKTest debug APK
./gradlew assemblePkqaDebug        # PKqa debug APK

# Firebase
firebase use prod|pktest|pkqa
firebase deploy --only functions
firebase deploy --only firestore:rules,firestore:indexes
```

## Need Help?

- **Firebase Setup:** [Firebase Documentation](https://firebase.google.com/docs)
- **Capacitor Config:** [Capacitor Documentation](https://capacitorjs.com/docs/config)
- **Angular Environments:** [Angular Environments Guide](https://angular.io/guide/build#configuring-application-environments)
- **Android Product Flavors:** [Android Developer Guide](https://developer.android.com/studio/build/build-variants)
- **GitHub Actions:** [GitHub Actions Documentation](https://docs.github.com/en/actions)
