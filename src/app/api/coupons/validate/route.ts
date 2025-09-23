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
    const { couponCode, deliveryDate } = await req.json();

    if (!couponCode) {
      return errorHandler(new Error('El código de cupón es requerido.'), 400);
    }
    
    if (!userId && !sessionId) {
      return errorHandler(new Error('No se pudo identificar el carrito.'), 400);
    }
    
    await couponService.applyCouponToCart({
      couponCode,
      userId,
      sessionId,
      deliveryDate
    });

    const updatedCart = await cartService.getCartContents({ userId, sessionId });
    
    // Asumimos que si la aplicación fue exitosa, el cupón es válido.
    // El SP ya hizo la validación. Lo buscamos para devolver sus detalles.
    const dbCoupon = await couponService.findValidCouponByCode(couponCode, deliveryDate);

    return successResponse({
        cart: updatedCart,
        coupon: dbCoupon
    });

  } catch (error) {
    if (error instanceof ZodError) {
      return errorHandler(error, 400);
    }
    console.error('[API_COUPON_VALIDATE_ERROR]', error);
    return errorHandler(error);
  }
}
