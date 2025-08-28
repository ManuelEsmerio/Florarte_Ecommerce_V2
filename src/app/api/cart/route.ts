
// src/app/api/cart/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { getIdentity } from '@/utils/request-utils';
import { cartService } from '@/services/cartService';

/**
 * GET /api/cart
 * Obtiene el contenido del carrito para la sesión/usuario actual.
 */
export async function GET(req: NextRequest) {
  try {
    const { userId, sessionId } = await getIdentity(req);
    
    if (!sessionId && !userId) {
      // This should theoretically not be hit if middleware is active
      return successResponse({ items: [], totalItems: 0, subtotal: 0 });
    }

    const cartContents = await cartService.getCartContents({
      userId: userId,
      sessionId: sessionId,
    });
    
    return successResponse(cartContents);
  } catch (error) {
    return errorHandler(error);
  }
}


/**
 * POST /api/cart
 * Añade, actualiza o elimina un ítem del carrito usando el SP.
 */
export async function POST(req: NextRequest) {
  try {
    const { userId, sessionId } = await getIdentity(req);

    if (!sessionId) {
      // Este error ya no debería ocurrir gracias al middleware, pero lo mantenemos como salvaguarda.
      return errorHandler(new Error("No se pudo obtener o crear la sesión del carrito."), 400);
    }
    
    const body = await req.json();

    const params = {
      sessionId: sessionId,
      userId: userId || null,
      mode: body.mode,
      productId: body.productId,
      variantId: body.variantId || null,
      quantity: body.quantity,
      customPhotoId: body.customPhotoId || null,
      customPhotoUrl: body.customPhotoUrl || null,
    };
    
    const result = await cartService.upsertItem(params);
    
    if(result.resultCode <= 0) { // Si el SP devuelve un error
        return errorHandler(new Error(result.message), 400);
    }
    
    return successResponse({
      itemId: result.itemId,
      totalItems: result.totalItems,
      subtotal: result.subtotal,
      message: result.message
    });

  } catch (error) {
    return errorHandler(error);
  }
}
