// src/app/api/coupons/validate/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { getIdentity } from '@/utils/request-utils';
import { couponService } from '@/services/couponService';
import { ZodError } from 'zod';

/**
 * POST /api/coupons/validate
 * Valida un cupón para el carrito actual del usuario/sesión.
 */
export async function POST(req: NextRequest) {
  try {
    const { userId, sessionId } = await getIdentity(req);
    const { couponCode } = await req.json();

    if (!couponCode) {
      return errorHandler(new Error('El código de cupón es requerido.'), 400);
    }
    
    if (!userId && !sessionId) {
      return errorHandler(new Error('No se pudo identificar el carrito.'), 400);
    }
    
    const validationResult = await couponService.validateCouponForCart({
      couponCode,
      userId,
      sessionId
    });

    return successResponse(validationResult);

  } catch (error) {
    if (error instanceof ZodError) {
      return errorHandler(error, 400);
    }
    console.error('[API_COUPON_VALIDATE_ERROR]', error);
    return errorHandler(error);
  }
}
