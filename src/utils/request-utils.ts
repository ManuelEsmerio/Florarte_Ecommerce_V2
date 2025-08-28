// src/utils/request-utils.ts
import { type NextRequest } from 'next/server';
import { getDecodedToken, type UserSession } from '@/utils/auth';
import { getCookie } from 'cookies-next';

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
 * Obtiene la identidad del usuario para una petición, priorizando al usuario autenticado.
 * - Si el usuario está logueado, devuelve el `userId`.
 * - Si es un invitado, devuelve el `sessionId` de la cookie.
 * @param req La petición entrante de Next.js.
 * @returns Una promesa que resuelve a un objeto con `userId` O `sessionId`.
 */
export async function getIdentity(req: NextRequest): Promise<Identity> {
  // 1. Intentar obtener el usuario autenticado a partir del token JWT.
  const user: UserSession | null = await getDecodedToken(req);

  if (user?.dbId) {
    // Si el usuario está autenticado, devolvemos su ID y un sessionId nulo.
    // El backend priorizará el userId.
    return {
      userId: user.dbId,
      sessionId: null, 
    };
  }

  // 2. Si no hay usuario autenticado, es un invitado. Obtenemos el sessionId de la cookie.
  const sessionId = req.cookies.get('cart_session_id')?.value || null;

  if (!sessionId) {
    // Este caso no debería ocurrir si el frontend establece la cookie, pero es una salvaguarda.
    throw new Error('Se requiere una sesión o un usuario para modificar el carrito.');
  }

  return {
    userId: null,
    sessionId: sessionId,
  };
}
