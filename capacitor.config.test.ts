import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.positivekonnections.app.test',
  appName: 'PKTest',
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
