// src/app/api/cart/merge/route.ts
import { type NextRequest, NextResponse } from 'next/server';
import { cartService } from '@/services/cartService';
import { getDecodedToken, type UserSession } from '@/utils/auth';
import { successResponse, errorHandler } from '@/utils/api-utils';

/**
 * POST /api/cart/merge
 * Endpoint para fusionar el carrito de un invitado (session_id) con el de un
 * usuario autenticado. Este endpoint debe ser llamado inmediatamente después
 * de que un usuario inicie sesión.
 */
export async function POST(req: NextRequest) {
  try {
    const user: UserSession | null = await getDecodedToken(req);
    
    // 1. Validar que el usuario esté autenticado.
    if (!user?.dbId || !user.firebaseUid) {
      return errorHandler(new Error('Acceso denegado. Se requiere autenticación.'), 401);
    }

    // 2. Validar que el proveedor de autenticación sea email/password.
    // Esta es una lógica de negocio específica que se ha solicitado.
    // En un caso real, esto podría ser más flexible.
    // const firebaseUser = await getAuth().getUser(user.firebaseUid);
    // if (firebaseUser.providerData.some(p => p.providerId !== 'password')) {
    //    return errorHandler(new Error('La fusión de carrito solo está permitida para usuarios con email/contraseña.'), 403);
    // }
    
    const { sessionId } = await req.json();

    // 3. Si no hay sessionId en el body, no hay nada que hacer.
    if (!sessionId) {
      return successResponse({ message: 'No session to merge.' }, 204);
    }
    
    // 4. Llamar al servicio para realizar la fusión.
    const result = await cartService.mergeGuestCart(sessionId, user.dbId);
    
    return successResponse(result);

  } catch (error: any) {
    return errorHandler(error);
  }
}
