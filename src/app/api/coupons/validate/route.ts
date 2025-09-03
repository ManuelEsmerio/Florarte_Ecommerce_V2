// src/app/api/coupons/validate/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { getIdentity } from '@/utils/request-utils';
import { couponService } from '@/services/couponService';
import { cartService } from '@/services/cartService';
import { ZodError } from 'zod';

/**
 * POST /api/coupons/validate
 * Aplica un cupón al carrito del usuario/sesión.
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
    
    // El SP ahora aplica el cupón directamente.
    await couponService.applyCouponToCart({
      couponCode,
      userId,
      sessionId
    });

    // Después de una aplicación exitosa, obtenemos el carrito actualizado para devolverlo.
    const updatedCart = await cartService.getCartContents({ userId, sessionId });
    
    const dbCoupon = await couponService.getAllCoupons({search: couponCode, status: ['vigente'], page: 1, limit: 1});

    return successResponse({
        cart: updatedCart,
        coupon: dbCoupon.coupons.length > 0 ? dbCoupon.coupons[0] : null
    });

  } catch (error) {
    if (error instanceof ZodError) {
      return errorHandler(error, 400);
    }
    console.error('[API_COUPON_VALIDATE_ERROR]', error);
    return errorHandler(error);
  }
}
