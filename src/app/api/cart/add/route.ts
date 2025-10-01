// src/app/api/cart/add/route.ts
import { type NextRequest } from 'next/server';
import { cartService } from '@/services/cartService';
import { getIdentity, toIntOrThrow, toIntOrNull } from '@/utils/request-utils';
import { successResponse, errorHandler } from '@/utils/api-utils';

/**
 * POST /api/cart/add
 * Endpoint para agregar un artículo al carrito.
 */
export async function POST(req: NextRequest) {
  try {
    const { userId, sessionId } = await getIdentity(req);

    if (!sessionId && !userId) {
      throw new Error("Se requiere una sesión o un usuario para modificar el carrito.");
    }

    const formData = await req.formData();

    // Extraer datos del FormData
    const productId = toIntOrThrow(formData.get('productId'), 'productId');
    const quantity = toIntOrThrow(formData.get('quantity'), 'quantity');
    const variantId = toIntOrNull(formData.get('variantId'));
    const isComplement = formData.get('isComplement') === 'true';
    const parentCartItemId = formData.get('parentCartItemId') as string | null;
    const customPhotoFile = formData.get('customPhotoFile') as File | null;
    
    if (quantity < 1) {
      throw new Error('La cantidad debe ser al menos 1.');
    }
    
    const result = await cartService.upsertItem({
      sessionId,
      userId,
      productId,
      variantId,
      quantity,
      customPhotoUrl: null,
      customPhotoFile: customPhotoFile,
      isComplement,
      parentCartItemId
    });

    if (result.result <= 0) {
      // Si el SP indica un error, lo lanzamos para que sea manejado por el errorHandler.
      throw new Error(result.message || 'No se pudo agregar el artículo al carrito.');
    }
    
    // Después de un upsert exitoso, obtenemos y devolvemos el estado completo del carrito.
    const finalCart = await cartService.getCartContents({ userId, sessionId });
    
    return successResponse({
        ...finalCart,
        cart_item_id: result.cart_item_id, // Añadimos el ID del item insertado/actualizado
    }, 200);

  } catch (error: any) {
    // El errorHandler estandariza la respuesta de error.
    return errorHandler(error, 400);
  }
}
