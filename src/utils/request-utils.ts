
// src/utils/request-utils.ts
import { type NextRequest, NextResponse } from 'next/server';
import { getDecodedToken, type UserSession } from '@/utils/auth';
import { v4 as uuidv4 } from 'uuid';
import { cookies } from 'next/headers';

/**
 * Obtiene el ID de sesión de la cookie.
 */
export function getSessionId(req: NextRequest): string | null {
    return req.cookies.get('cart_session_id')?.value || null;
}

/**
 * Obtiene o crea un ID de sesión y lo establece en la cookie de respuesta.
 */
export function getOrCreateSessionId(req: NextRequest, res: NextResponse): string {
    let sessionId = getSessionId(req);
    if (!sessionId) {
        sessionId = uuidv4();
        res.cookies.set('cart_session_id', sessionId, {
            httpOnly: true,
            secure: process.env.NODE_ENV !== 'development',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 30, // 30 days
            path: '/',
        });
    }
    return sessionId;
}


/**
 * Convierte un valor a un número entero o null.
 * Útil para manejar parámetros opcionales de forma segura.
 * @param value El valor a convertir.
 * @returns El número entero o null si el valor es nulo, indefinido, vacío o no numérico.
 */
export function toIntOrNull(value: any): number | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const num = parseInt(value, 10);
  return isNaN(num) ? null : num;
}

/**
 * Convierte un valor a un número entero o lanza un error.
 * Útil para validar parámetros numéricos requeridos.
 * @param value El valor a convertir.
 * @param fieldName El nombre del campo para el mensaje de error.
 * @returns El número entero.
 * @throws Error si el valor no se puede convertir a un entero.
 */
export function toIntOrThrow(value: any, fieldName: string): number {
  const num = parseInt(value, 10);
  if (isNaN(num)) {
    throw new Error(`El campo '${fieldName}' debe ser un número entero válido.`);
  }
  return num;
}


interface Identity {
  userId: number | null;
  sessionId: string | null;
}

/**
 * Obtiene la identidad de la solicitud, ya sea a través de un token de usuario
 * autenticado o de una cookie de sesión.
 * @param req La solicitud entrante (NextRequest).
 * @param res La respuesta saliente (NextResponse), necesaria si se debe crear una sesión.
 * @returns Una promesa que resuelve a un objeto con `userId` y/o `sessionId`.
 */
export async function getIdentity(req: NextRequest, res?: NextResponse): Promise<Identity> {
  const user: UserSession | null = await getDecodedToken(req);
  
  let sessionId = getSessionId(req);
  
  if (!user && !sessionId && res) {
      sessionId = getOrCreateSessionId(req, res);
  }

  return {
    userId: user?.dbId ?? null,
    sessionId,
  };
}
