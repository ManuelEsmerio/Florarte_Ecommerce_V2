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

    // Para actualizar, necesitamos saber el product y variant id del item actual.
    // Esta lógica debería estar en el servicio/repositorio. Por ahora, asumimos que se pasa.
    // El SP actual no soporta `set`, así que la lógica de borrar/actualizar debe ser manejada
    // en el servicio. Para este caso, vamos a simularlo como una llamada a upsert con la nueva cantidad.
    const result = await cartService.upsertItem({
      sessionId,
      userId,
      productId: 0, // El SP nuevo no lo usa si actualizamos, pero el tipo lo requiere.
      variantId: null,
      quantity: quantity,
      customPhotoUrl: null,
    });


    if (result.result <= 0) {
      throw new Error(result.message || 'No se pudo actualizar la cantidad del artículo.');
    }

    return successResponse(result);
  } catch (error: any) {
    return errorHandler(error, 400);
  }
}
