// src/lib/utils/auth.ts
import { NextRequest } from 'next/server';
import { auth as firebaseAdminAuth } from '@/lib/firebase-admin';
import { userRepository } from '@/repositories/userRepository';

/**
 * Representa la sesión completa del usuario, combinando
 * datos de Firebase y de tu base de datos local.
 * Este tipo es útil para la autorización en las APIs.
 */
export interface UserSession {
  firebaseUid: string;
  email?: string | null;
  dbId: number; // ID numérico de tu base de datos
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

    const decodedToken = await firebaseAdminAuth.verifyIdToken(idToken);
    
    // Buscar al usuario en tu BD usando el UID de Firebase
    const dbUser = await userRepository.findByFirebaseUid(decodedToken.uid);
    if (!dbUser) {
      console.warn(`Usuario de Firebase con UID ${decodedToken.uid} no encontrado en la base de datos local.`);
      return null;
    }
    
    return {
      firebaseUid: decodedToken.uid,
      email: decodedToken.email,
      dbId: dbUser.id, // Usamos el ID de nuestra base de datos
    };
  } catch (err) {
    console.error("Token inválido o expirado", err);
    return null;
  }
}
