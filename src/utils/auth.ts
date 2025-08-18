// src/lib/utils/auth.ts
import { NextRequest } from 'next/server';
// 1. Importamos el objeto 'auth' directamente desde nuestro módulo auto-inicializado.
import { auth as firebaseAdminAuth } from '@/lib/firebase-admin';
import { userService } from '@/services/userService'; // Asegúrate de que esta ruta sea correcta
import type { User } from '@/lib/definitions';

/**
 * Representa la sesión completa del usuario, combinando
 * datos de Firebase y de tu base de datos local.
 * Este tipo es útil para la autorización en las APIs.
 */
export type UserSession = User & {
  uid: string;
};

/**
 * Obtiene el token de la cabecera, lo verifica con Firebase Admin,
 * y luego "hidrata" el token con los datos correspondientes de la base de datos local.
 * 
 * @param req La petición entrante de Next.js.
 * @returns Un objeto UserSession completo o null si la autorización falla.
 */
export async function getDecodedToken(req: NextRequest): Promise<UserSession | null> {
  const authorization = req.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return null; // No hay cabecera de autorización o tiene el formato incorrecto
  }
  
  const idToken = authorization.split('Bearer ')[1];
  
  try {
    // 2. Ya no necesitamos 'initFirebaseAdmin()'. El módulo se inicializa solo.
    // Verificamos el token para obtener los datos de Firebase.
    const decodedFirebaseToken = await firebaseAdminAuth.verifyIdToken(idToken);
    
    // 3. Usamos nuestro robusto servicio 'syncUser' para encontrar o crear al usuario en nuestra BD.
    // Esto centraliza la lógica y evita duplicar código.
    const localUser = await userService.syncUser(decodedFirebaseToken);

    if (!localUser) {
      // Si el servicio no pudo encontrar o crear al usuario, la sesión es inválida.
      return null;
    }
    
    // 4. Devolvemos el usuario completo de nuestra BD, que ya está mapeado.
    return localUser as UserSession;

  } catch (error) {
    console.error("Error al decodificar o hidratar el token:", error);
    return null; // El token es inválido, expirado o hubo otro error.
  }
}