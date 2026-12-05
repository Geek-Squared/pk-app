import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.positivekonnections.app.test',
  appName: 'PK Test',
  webDir: 'www',
  plugins: {
    StatusBar: {
      style: 'DARK',
    },
    FirebaseMessaging: {
      presentationOptions: ["alert", "badge", "sound"],
    },
  },
};

export default config;
