// src/app/api/cart/update/[cartItemId]/route.ts
import { type NextRequest } from 'next/server';
import { cartService } from '@/services/cartService';
import { getIdentity, toIntOrThrow } from '@/utils/request-utils';
import { successResponse, errorHandler } from '@/utils/api-utils';

interface RouteParams {
  params: { cartItemId: string };
}

/**
 * POST /api/cart/update/[cartItemId]
 * Endpoint para establecer una cantidad específica de un artículo en el carrito.
 */
export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const { userId, sessionId } = await getIdentity(req);
    const body = await req.json();
    const cartItemId = parseInt(params.cartItemId, 10);

    if (isNaN(cartItemId)) {
        throw new Error("ID de artículo inválido.");
    }

    const quantity = toIntOrThrow(body.quantity, 'quantity'); 

    if (quantity < 0) {
      throw new Error('La cantidad no puede ser negativa.');
    }

    if (!sessionId && !userId) {
        throw new Error("Se requiere una sesión o un usuario para modificar el carrito.");
    }

    // El servicio removeItem ya maneja quantity = 0, pero por claridad lo separamos.
    if (quantity === 0) {
        await cartService.removeItem(cartItemId, { userId, sessionId });
    } else {
        // En un SP más avanzado, podríamos actualizar directamente.
        // Por ahora, asumimos que el SP maneja esto, pero la lógica necesita ser robusta.
        // TODO: Adaptar a un SP que permita `SET` quantity.
        // Esta implementación temporal puede no ser correcta si el SP no identifica por cartItemId.
        const itemToUpdate = await cartService.getCartItem(cartItemId);
        if (!itemToUpdate) {
            throw new Error("Artículo no encontrado en el carrito.");
        }

        await cartService.upsertItem({
            sessionId,
            userId,
            productId: itemToUpdate.id,
            variantId: itemToUpdate.variants?.[0]?.id || null,
            quantity: quantity,
            customPhotoUrl: itemToUpdate.customPhotoUrl || null,
        });
    }
    
    const finalCart = await cartService.getCartContents({userId, sessionId});

    return successResponse(finalCart);
  } catch (error: any) {
    return errorHandler(error, 400);
  }
}
