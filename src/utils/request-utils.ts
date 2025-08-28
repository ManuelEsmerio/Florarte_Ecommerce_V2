
// src/utils/request-utils.ts
import { type NextRequest, NextResponse } from 'next/server';
import { getDecodedToken, type UserSession } from '@/utils/auth';

/**
 * Obtiene el ID de sesión de la cookie de la solicitud.
 * El middleware asegura que esta cookie casi siempre existirá.
 */
export function getSessionId(req: NextRequest): string | null {
    return req.cookies.get('cart_session_id')?.value || null;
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
