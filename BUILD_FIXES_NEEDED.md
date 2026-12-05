# Build Fixes Required

Resolved. Angular 20 treats components as standalone unless `standalone: false` is set. `ResetPasswordPage`, `ExploreContainerComponent`, `AboutPage`, and `NotificationsPage` are declared in their NgModules and were missing that flag, so AOT builds failed. They now set `standalone: false`, matching the other NgModule pages.

## Pre-Existing Angular Build Errors

These errors blocked AOT builds until `standalone: false` was added:

### Error: Standalone Components Declared in NgModules

Several components are marked as `standalone: true` but are being declared in NgModules instead of imported.

#### Affected Components:

1. **ResetPasswordPage** (`src/app/authentication/reset-password/reset-password.module.ts`)
   ```
   Error: Component ResetPasswordPage is standalone, and cannot be declared in an NgModule.
   ```

2. **ExploreContainerComponent** (`src/app/explore-container/explore-container.module.ts`)
   ```
   Error: Component ExploreContainerComponent is standalone, and cannot be declared in an NgModule.
   ```

3. **AboutPage** (`src/app/pages/about/about.module.ts`)
   ```
   Error: Component AboutPage is standalone, and cannot be declared in an NgModule.
   ```

4. **NotificationsPage** (`src/app/pages/notifications/notifications.module.ts`)
   ```
   Error: Component NotificationsPage is standalone, and cannot be declared in an NgModule.
   ```

### How to Fix

For each affected component, choose ONE of these options:

#### Option A: Convert to Non-Standalone (Recommended for existing module-based architecture)

Remove `standalone: true` from the component decorator:

```typescript
// BEFORE
@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [...],
  template: ...
})

// AFTER
@Component({
  selector: 'app-reset-password',
  template: ...
})
```

Then keep it in the NgModule's `declarations` array.

#### Option B: Import Instead of Declare

Keep the component as standalone and import it instead:

```typescript
// In the module file
@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    ResetPasswordPage  // Import instead of declare
  ],
  // declarations: [ResetPasswordPage]  // Remove from declarations
})
```

## Multi-Environment Setup Impact

These build errors **are not caused by the multi-environment setup**. They are pre-existing issues that prevent:

1. Building production APKs/AABs
2. Building debug APKs for pktest/pkqa
3. Running the GitHub Actions CI workflow successfully

## Priority

**HIGH** - Must be fixed before:
- Creating installable APKs for any environment
- Testing the multi-environment setup on devices
- Running CI builds successfully

## Steps After Fixing

Once these errors are resolved:

1. Test builds for all environments:
   ```bash
   npm run build -- --configuration=production
   npm run build -- --configuration=test
   npm run build -- --configuration=qa
   ```

2. Build Android APKs:
   ```bash
   # Production
   npm run build -- --configuration=production
   npx cap sync android --config capacitor.config.prod.ts
   cd android && ./gradlew assembleProdRelease

   # PKTest
   npm run build -- --configuration=test
   npx cap sync android --config capacitor.config.test.ts
   cd android && ./gradlew assemblePktestDebug

   # PKqa
   npm run build -- --configuration=qa
   npx cap sync android --config capacitor.config.qa.ts
   cd android && ./gradlew assemblePkqaDebug
   ```

3. Verify side-by-side installation by installing all three APKs on a device

4. Push to trigger GitHub Actions workflow
