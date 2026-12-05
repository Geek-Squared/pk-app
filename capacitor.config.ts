import type { CapacitorConfig } from '@capacitor/cli';
import { readFileSync } from 'fs';
import { join } from 'path';

/**
 * Capacitor has no --config flag. Select an environment with PK_ENV:
 *   PK_ENV=prod   npx cap sync android   (default)
 *   PK_ENV=pktest npx cap sync android
 *   PK_ENV=pkqa   npx cap sync android
 * App id and display name come from config/env/<PK_ENV>.json.
 */
const envName = process.env.PK_ENV || 'prod';
const envPath = join(__dirname, 'config', 'env', `${envName}.json`);
const envFile = JSON.parse(readFileSync(envPath, 'utf8')) as {
  appId: string;
  appName: string;
};

const config: CapacitorConfig = {
  appId: envFile.appId,
  appName: envFile.appName,
  webDir: 'www',
  plugins: {
    StatusBar: {
      style: 'DARK',
    },
    FirebaseMessaging: {
      presentationOptions: ['alert', 'badge', 'sound'],
    },
  },
};

export default config;
