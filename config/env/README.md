# Environment Configuration Files

These JSON files contain environment-specific configuration that gets used at build time.

## Files

- `prod.json` - Production environment configuration
- `pktest.json` - Test environment configuration (placeholders)
- `pkqa.json` - QA environment configuration (placeholders)

## Usage

These files are referenced by:
1. **Angular environment files** (`src/environments/*.ts`) - Import values for web builds
2. **GitHub Actions workflow** - Used to inject configs during CI builds
3. **Build scripts** - Can be used by custom build scripts to parameterize builds

## Updating Configurations

### For Test/QA Environments

When you create the Firebase projects:

1. Update `pktest.json` or `pkqa.json` with real values:
   ```json
   {
     "firebase": {
       "projectId": "your-actual-project-id",
       "apiKey": "your-actual-api-key",
       ...
     }
   }
   ```

2. Update the corresponding `google-services.json` file:
   - `android/app/src/pktest/google-services.json`
   - `android/app/src/pkqa/google-services.json`

3. Update the TypeScript environment file:
   - `src/environments/environment.test.ts`
   - `src/environments/environment.qa.ts`

### Security Notes

- These files are **committed to the repository** (they're not secrets)
- Firebase web config (apiKey, projectId, etc.) is public by design
- Never commit:
  - `serverKey` (FCM server key) - belongs in backend
  - Service account credentials
  - Private API keys for third-party services

## CI/CD Usage

The GitHub Actions workflow uses these files plus GitHub Secrets to build APKs:

1. Reads `config/env/{environment}.json` for Firebase config
2. Reads `GOOGLE_SERVICES_{ENV}` secret for `google-services.json`
3. Reads `SIGNING_KEYSTORE` and related secrets for release signing

See `ENVIRONMENTS.md` for details on required GitHub Secrets.
