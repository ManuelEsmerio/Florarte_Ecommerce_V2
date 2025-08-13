
// src/lib/firebase-admin.ts
import * as admin from 'firebase-admin';

// This is a one-time setup
// Ensure you have the GOOGLE_APPLICATION_CREDENTIALS environment variable set
// pointing to your service account key file.
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    storageBucket: 'florarte-online.appspot.com'
  });
}

export const auth = admin.auth();
export const storage = admin.storage();
export default admin;
