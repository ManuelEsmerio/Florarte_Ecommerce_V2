import * as admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

// Asegúrate de que tus variables de entorno para la cuenta de servicio están cargadas.
// Por ejemplo, usando process.env.GOOGLE_APPLICATION_CREDENTIALS
// o las variables FIREBASE_CONFIG en Vercel/Firebase Hosting.

const serviceAccount = {
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  clientEmail: process.env.NEXT_PUBLIC_FIREBASE_CLIENT_EMAIL,
  privateKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.replace(/\\n/g, '\n'), // Formatea la clave privada
};

// Evitamos inicializar la app múltiples veces durante el hot-reloading.
if (!getApps().length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    // Añade otras configuraciones si las necesitas, como storageBucket
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  });
  console.log('Firebase Admin SDK inicializado.');
}

// Exportamos el objeto 'auth' del SDK ya inicializado.
export const auth = admin.auth();

// Opcional pero recomendado: exportar otros servicios si los usas
export const storage = admin.storage();

// Exportamos el objeto 'admin' completo por si lo necesitas en otro lugar.
export default admin;
