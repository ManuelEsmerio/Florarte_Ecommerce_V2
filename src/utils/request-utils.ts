// src/utils/request-utils.ts
import { type NextRequest } from 'next/server';
import { getDecodedToken, type UserSession } from '@/utils/auth';
import { getOrCreateSessionId } from '@/utils/session';
import { NextResponse } from 'next/server';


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
  response?: NextResponse;
}

/**
 * Obtiene la identidad de la solicitud, ya sea a través de un token de usuario
 * o de una cookie de sesión garantizada por el middleware.
 * @param req La solicitud entrante (NextRequest).
 * @returns Una promesa que resuelve a un objeto con `userId` y/o `sessionId`.
 */
export async function getIdentity(req: NextRequest): Promise<Identity> {
  const user: UserSession | null = await getDecodedToken(req);
  
  // Usamos el helper para obtener o crear la sesión
  const { sessionId, response } = getOrCreateSessionId(req);
  
  return {
    userId: user?.dbId ?? null,
    sessionId,
    response,
  };
}
