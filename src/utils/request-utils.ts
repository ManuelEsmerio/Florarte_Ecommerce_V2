// src/utils/request-utils.ts
import { type NextRequest, NextResponse } from 'next/server';
import { getDecodedToken, type UserSession } from '@/utils/auth';
import { randomUUID } from 'crypto';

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

/**
 * Asegura la existencia de un session_id, creándolo si no existe
 * y estableciéndolo en una cookie en la respuesta.
 * @param res El objeto NextResponse para establecer la cookie.
 * @returns El nuevo session_id.
 */
export function ensureSessionId(res: NextResponse): string {
  const sessionId = randomUUID().replace(/-/g, '');
  res.cookies.set('session_id', sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30, // 30 días
    path: '/',
  });
  return sessionId;
}

interface Identity {
  userId: number | null;
  sessionId: string | null;
}

/**
 * Obtiene la identidad de la solicitud, ya sea a través de un token de usuario
 * autenticado o de una cookie de sesión. Si ninguna existe, crea una nueva
 * cookie de sesión.
 * @param req La solicitud entrante (NextRequest).
 * @param res La respuesta saliente (NextResponse) para poder establecer la cookie si es necesario.
 * @returns Una promesa que resuelve a un objeto con `userId` y/o `sessionId`.
 */
export async function getIdentity(req: NextRequest, res: NextResponse): Promise<Identity> {
  const user: UserSession | null = await getDecodedToken(req);
  let sessionId: string | null = req.cookies.get('session_id')?.value ?? null;

  if (!user && !sessionId) {
    sessionId = ensureSessionId(res);
  }

  return {
    userId: user?.dbId ?? null,
    sessionId,
  };
}
