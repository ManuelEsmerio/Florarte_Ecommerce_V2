// src/utils/request-utils.ts
import { type NextRequest, NextResponse } from 'next/server';
import { getDecodedToken, type UserSession } from '@/utils/auth';

const CART_SESSION_COOKIE = 'cart_session_id';

/**
 * Obtiene el ID de sesión de la cookie de la solicitud o de la cabecera inyectada por el middleware.
 */
export function getSessionId(req: NextRequest): string | null {
    return req.cookies.get(CART_SESSION_COOKIE)?.value || req.headers.get('x-session-id');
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
 * o de una cookie de sesión garantizada por el middleware.
 * @param req La solicitud entrante (NextRequest).
 * @returns Una promesa que resuelve a un objeto con `userId` y/o `sessionId`.
 */
export async function getIdentity(req: NextRequest): Promise<Identity> {
  const user: UserSession | null = await getDecodedToken(req);
  const sessionId = getSessionId(req);
  
  return {
    userId: user?.dbId ?? null,
    sessionId,
  };
}
