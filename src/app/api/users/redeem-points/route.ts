// src/app/api/users/redeem-points/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { getDecodedToken, UserSession } from '@/utils/auth';
import { userService } from '@/services/userService';

/**
 * POST /api/users/redeem-points
 * Endpoint protegido para que un usuario canjee sus puntos de lealtad por cupones.
 */
export async function POST(req: NextRequest) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) {
      return errorHandler(new Error('Acceso denegado. Se requiere autenticación.'), 401);
    }
    
    const body = await req.json();
    const quantity = parseInt(body.quantity, 10);

    if (isNaN(quantity) || quantity < 1) {
      return errorHandler(new Error('La cantidad de cupones a canjear no es válida.'), 400);
    }

    await userService.redeemLoyaltyPoints(session.dbId, quantity);
    
    return successResponse({ 
      message: `¡Felicidades! Has canjeado ${quantity} cupón(es) exitosamente.` 
    });

  } catch (error) {
    console.error('[API_REDEEM_POINTS_ERROR]', error);
    return errorHandler(error);
  }
}
