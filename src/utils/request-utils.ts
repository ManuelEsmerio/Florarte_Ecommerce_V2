// src/utils/request-utils.ts
import { type NextRequest, NextResponse } from 'next/server';
import { getDecodedToken, type UserSession } from '@/utils/auth';
import { v4 as uuidv4 } from 'uuid';

const CART_SESSION_COOKIE = 'cart_session_id';

/**
 * Obtiene el ID de sesión de la cookie de la solicitud.
 */
export function getSessionId(req: NextRequest): string | null {
    return req.cookies.get(CART_SESSION_COOKIE)?.value || null;
}

/**
 * Convierte un valor a un número entero o null.
 */
export function toIntOrNull(value: any): number | null {
  if (value === undefined || value === null || value === '') return null;
  const num = parseInt(value, 10);
  return isNaN(num) ? null : num;
}

/**
 * Convierte un valor a un número entero o lanza un error.
 */
export function toIntOrThrow(value: any, fieldName: string): number {
  const num = parseInt(value, 10);
  if (isNaN(num)) throw new Error(`El campo '${fieldName}' debe ser un número entero válido.`);
  return num;
}

interface Identity {
  userId: number | null;
  sessionId: string | null;
}

/**
 * Obtiene la identidad de la solicitud, ya sea a través de un token de usuario
 * o de una cookie de sesión. Si no existe una cookie de sesión, la crea.
 * @param req La solicitud entrante (NextRequest).
 * @param res La respuesta saliente (NextResponse), necesaria para establecer la cookie.
 * @returns Una promesa que resuelve a un objeto con `userId` y/o `sessionId`.
 */
export async function getIdentity(req: NextRequest, res?: NextResponse): Promise<Identity> {
  const user: UserSession | null = await getDecodedToken(req);
  let sessionId = getSessionId(req);
  
  // Si no hay sesión de usuario Y no hay cookie de sesión, creamos una.
  if (!user && !sessionId && res) {
      sessionId = uuidv4();
      res.cookies.set({
        name: CART_SESSION_COOKIE,
        value: sessionId,
        httpOnly: true,
        secure: process.env.NODE_ENV !== 'development',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, // 30 días
        path: '/',
      });
  }

  return {
    userId: user?.dbId ?? null,
    sessionId,
  };
}
