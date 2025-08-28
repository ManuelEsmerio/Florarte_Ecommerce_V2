
// src/utils/request-utils.ts
import { type NextRequest } from 'next/server';
import { getDecodedToken, type UserSession } from '@/utils/auth';
import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

const CART_SESSION_COOKIE = 'cart_session_id';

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
 * o de una cookie de sesión garantizada.
 * @param req La solicitud entrante (NextRequest).
 * @returns Una promesa que resuelve a un objeto con `userId` y/o `sessionId`.
 */
export async function getIdentity(req: NextRequest): Promise<Identity> {
  const user: UserSession | null = await getDecodedToken(req);

  let sessionId = req.cookies.get(CART_SESSION_COOKIE)?.value;
  let response: NextResponse | undefined;

  // if (!sessionId) {
  //   sessionId = uuidv4();
  //   response = new NextResponse();
  //   response.cookies.set({
  //     name: CART_SESSION_COOKIE,
  //     value: sessionId,
  //     httpOnly: true,
  //     secure: process.env.NODE_ENV !== 'development',
  //     sameSite: 'lax',
  //     maxAge: 60 * 60 * 24 * 30, // 30 días
  //     path: '/',
  //   });
  // }
  
  return {
    userId: user?.dbId ?? null,
    sessionId,
    response,
  };
}
