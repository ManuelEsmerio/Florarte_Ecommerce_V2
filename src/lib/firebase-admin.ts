// src/lib/firebase-admin.ts
import admin from 'firebase-admin';

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : null;

export function initFirebaseAdmin() {
  if (!admin.apps.length) {
    if (!serviceAccount) {
      throw new Error('La clave de la cuenta de servicio de Firebase no está configurada en las variables de entorno.');
    }
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  }
}
