// src/app/api/cart/remove/[cartItemId]/route.ts
import { type NextRequest } from 'next/server';
import { cartService } from '@/services/cartService';
import { getIdentity } from '@/utils/request-utils';
import { successResponse, errorHandler } from '@/utils/api-utils';

interface RouteParams {
  params: { cartItemId: string };
}

/**
 * DELETE /api/cart/remove/[cartItemId]
 * Endpoint para eliminar un artículo del carrito.
 */
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const { userId, sessionId } = await getIdentity(req);
    const cartItemId = parseInt(params.cartItemId, 10);
    
    if (isNaN(cartItemId)) {
        throw new Error("ID de artículo inválido.");
    }

    if (!sessionId && !userId) {
        throw new Error("Se requiere una sesión o un usuario para modificar el carrito.");
    }

    const result = await cartService.upsertItem({
      sessionId,
      userId,
      // Los siguientes valores no son usados por el SP en modo 'set' quantity 0 pero son requeridos por el tipo
      productId: cartItemId, // Se podría buscar el productId, pero el SP nuevo no lo necesita para borrar
      variantId: null,
      quantity: 0,
      customPhotoUrl: null,
    });


    if (result.result <= 0) {
      throw new Error(result.message || 'No se pudo eliminar el artículo del carrito.');
    }

    return successResponse(result);
  } catch (error: any) {
    return errorHandler(error, 400);
  }
}
