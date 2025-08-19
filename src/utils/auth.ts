// src/lib/utils/auth.ts
import { NextRequest } from 'next/server';
// 1. Importamos el objeto 'auth' directamente desde nuestro módulo auto-inicializado.
import { auth as firebaseAdminAuth } from '@/lib/firebase-admin';
import { userService } from '@/services/userService'; // Asegúrate de que esta ruta sea correcta
import type { User } from '@/lib/definitions';
import { getAuth } from 'firebase-admin/auth';

/**
 * Representa la sesión completa del usuario, combinando
 * datos de Firebase y de tu base de datos local.
 * Este tipo es útil para la autorización en las APIs.
 */
export interface UserSession {
  firebaseUid: string;
  email?: string | null;
  dbId: string;
}

/**
 * Obtiene el token de la cabecera, lo verifica con Firebase Admin,
 * y luego "hidrata" el token con los datos correspondientes de la base de datos local.
 * 
 * @param req La petición entrante de Next.js.
 * @returns Un objeto UserSession completo o null si la autorización falla.
 */
export async function getDecodedToken(req: NextRequest): Promise<UserSession | null> {
  try {
    const authHeader = req.headers.get("authorization") || "";
    if (!authHeader.startsWith("Bearer ")) return null;

    const idToken = authHeader.split(" ")[1];

    // Firebase Admin valida la firma y devuelve el token decodificado
    const decodedToken = await getAuth().verifyIdToken(idToken);
    
    console.log('decodedToken: ', decodedToken)
    // Aquí ya tienes los datos del usuario: uid, email, etc.
    return {
      firebaseUid: decodedToken.uid,
      email: decodedToken.email,
      // cualquier otro campo que necesites
      dbId: decodedToken.uid, // normalmente relacionas con tu tabla usando firebase_uid
    };
  } catch (err) {
    console.error("Token inválido o expirado", err);
    return null;
  }
}