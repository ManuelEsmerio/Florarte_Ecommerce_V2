
// src/app/api/cart/add/route.ts
import { type NextRequest, NextResponse } from 'next/server';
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
    const deliveryDate = formData.get('deliveryDate') as string | null;
    const deliveryTimeSlot = formData.get('deliveryTimeSlot') as string | null;
    const photoFile = formData.get('customPhotoFile') as File | null;
    const isComplement = formData.get('isComplement') === 'true';
    const parentCartItemId = toIntOrNull(formData.get('parentCartItemId'));

    if (quantity < 1) {
      throw new Error('La cantidad debe ser al menos 1.');
    }
    
    if (isComplement && !parentCartItemId) {
      throw new Error('Un complemento debe tener un producto padre asociado.');
    }

    const result = await cartService.upsertItem({
      sessionId,
      userId,
      mode: 'add',
      productId,
      variantId,
      quantity,
      customPhotoId: null,
      customPhotoUrl: null,
      customPhotoFile: photoFile,
      deliveryDate: deliveryDate || null,
      deliveryTimeSlot: deliveryTimeSlot || null,
      isComplement,
      parentCartItemId
    });

    if (result.resultCode <= 0) {
      // Si el SP indica un error, lo lanzamos para que sea manejado por el errorHandler.
      throw new Error(result.message || 'No se pudo agregar el artículo al carrito.');
    }

    const data = {
      itemId: result.itemId,
      totalItems: result.totalItems,
      subtotal: result.subtotal,
      message: result.message,
    };

    return successResponse(data, 200);

  } catch (error: any) {
    // El errorHandler estandariza la respuesta de error.
    return errorHandler(error, 400);
  }
}
