export const environment = {
  /* Invite link used by the "Share App" action. Update this for the QA
     environment once deployed. */
  share: {
    url: 'https://play.google.com/store/apps/details?id=com.positivekonnections.app.qa',
    title: 'PK QA',
    text: 'Positive Konnections QA is a free, private space for support and reflection. Thought you might find it helpful.',
  },
  production: false,
  environment: 'qa',
  /* PLACEHOLDER: Replace with actual FCM VAPID key from Firebase Console
     (Project Settings > Cloud Messaging > Web Push certificates).
     For now, using prod key as placeholder. */
  fcmVapidKey: 'PLACEHOLDER_FCM_VAPID_KEY_FOR_QA',
  /* PLACEHOLDER: Replace with actual Firebase config from QA project.
     Run: firebase apps:sdkconfig web --project positive-konnections-qa
     Do NOT commit the serverKey (FCM server key) - it should be stored
     securely in backend environment variables or secrets manager. */
  firebaseConfig: {
    apiKey: 'PLACEHOLDER_API_KEY',
    authDomain: 'positive-konnections-qa.firebaseapp.com',
    databaseURL: 'https://positive-konnections-qa.firebaseio.com',
    projectId: 'positive-konnections-qa',
    storageBucket: 'positive-konnections-qa.appspot.com',
    messagingSenderId: 'PLACEHOLDER_SENDER_ID',
    appId: 'PLACEHOLDER_APP_ID',
    measurementId: 'PLACEHOLDER_MEASUREMENT_ID',
    // NOTE: serverKey should NOT be in client code - move to backend/functions
    serverKey: 'PLACEHOLDER_SERVER_KEY',
  },
};
