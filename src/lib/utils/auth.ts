// src/lib/utils/auth.ts
import { NextRequest } from 'next/server';
import { auth as adminAuth } from 'firebase-admin';
import { initFirebaseAdmin } from '../firebase-admin';

export interface DecodedToken {
  uid: string;
  email?: string;
  name?: string;
  dbId?: number;
  role?: 'customer' | 'admin' | 'delivery';
  auth_time: number;
  iat: number;
  exp: number;
  aud: string;
  iss: string;
  sub: string;
}

// Inicializar Firebase Admin SDK
initFirebaseAdmin();

/**
 * Verifica el token de Firebase ID del header de autorización.
 * @param req - The NextRequest object.
 * @returns El token decodificado si es válido, si no, null.
 */
export async function getDecodedToken(req: NextRequest): Promise<DecodedToken | null> {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        console.log('No auth header or bearer');
        return null;
    }
    const idToken = authHeader.split('Bearer ')[1];
    
    try {
        const decodedToken = await adminAuth().verifyIdToken(idToken, true); // El segundo argumento verifica si el token fue revocado
        
        if (!decodedToken.dbId || !decodedToken.role) {
             console.error("Token de Firebase verificado, pero faltan claims personalizados 'dbId' o 'role'. Asegúrate de que se establecen al registrar el usuario.");
             return null;
        }

        return {
            ...decodedToken,
            dbId: decodedToken.dbId as number,
            role: decodedToken.role as 'customer' | 'admin' | 'delivery',
        };
    } catch (error: any) {
        console.error('Error al verificar el token de Firebase:', error.message);
        return null;
    }
}


/**
 * Middleware para proteger rutas que requieren autenticación.
 */
export async function isAuthenticated(req: NextRequest): Promise<boolean> {
  const decodedToken = await getDecodedToken(req);
  return !!decodedToken && !!decodedToken.dbId;
};

/**
 * Middleware para proteger rutas que requieren rol de administrador.
 */
export async function isAdmin(req: NextRequest): Promise<boolean> {
    const decodedToken = await getDecodedToken(req);
    return !!decodedToken && decodedToken.role === 'admin';
};
