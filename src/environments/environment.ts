/* Default development environment - points to TEST by default.
   For local development against PROD, use: ng build --configuration=production
   or ng serve --configuration=production */
export const environment = {
  /* Invite link used by the "Share App" action. Defaults to the Play Store
     listing derived from the Capacitor appId (com.positivekonnections.app.test).
     Point this at a landing page or dynamic link if one exists. */
  share: {
    url: 'https://play.google.com/store/apps/details?id=com.positivekonnections.app.test',
    title: 'PK Test',
    text: 'Positive Konnections Test is a free, private space for support and reflection. Thought you might find it helpful.',
  },
  production: false,
  environment: 'test',
  /* PLACEHOLDER: Replace with actual FCM VAPID key from Firebase Console
     (Project Settings > Cloud Messaging > Web Push certificates) */
  fcmVapidKey: 'PLACEHOLDER_FCM_VAPID_KEY_FOR_TEST',
  /* PLACEHOLDER: Replace with actual Firebase config from test project.
     Run: firebase apps:sdkconfig web --project positive-konnections-test
     Do NOT commit the serverKey (FCM server key) - it should be stored
     securely in backend environment variables or secrets manager. */
  firebaseConfig: {
    apiKey: 'PLACEHOLDER_API_KEY',
    authDomain: 'positive-konnections-test.firebaseapp.com',
    databaseURL: 'https://positive-konnections-test.firebaseio.com',
    projectId: 'positive-konnections-test',
    storageBucket: 'positive-konnections-test.appspot.com',
    messagingSenderId: 'PLACEHOLDER_SENDER_ID',
    appId: 'PLACEHOLDER_APP_ID',
    measurementId: 'PLACEHOLDER_MEASUREMENT_ID',
    // NOTE: serverKey should NOT be in client code - move to backend/functions
    serverKey: 'PLACEHOLDER_SERVER_KEY',
  },
};
