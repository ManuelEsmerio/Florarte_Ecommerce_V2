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
  const res = new NextResponse();
  try {
    const { userId, sessionId } = await getIdentity(req, res);
    const body = await req.json();

    // Validar los datos de entrada
    const productId = toIntOrThrow(body.productId, 'productId');
    const quantity = toIntOrThrow(body.quantity, 'quantity');
    const variantId = toIntOrNull(body.variantId);
    const customPhotoId = toIntOrNull(body.customPhotoId);
    const customPhotoUrl = body.customPhotoUrl || null;

    if (quantity < 1) {
      throw new Error('La cantidad debe ser al menos 1.');
    }

    const params = {
      sessionId,
      userId,
      productId,
      variantId,
      quantity,
      customPhotoId,
      customPhotoUrl,
    };

    const result = await cartService.addItem(params);

    if (result.resultCode <= 0) {
      // Si el SP indica un error, lo lanzamos para que sea manejado por el errorHandler.
      throw new Error(result.message || 'No se pudo agregar el artículo al carrito.');
    }

    return successResponse({
      itemId: result.itemId,
      totalItems: result.totalItems,
      subtotal: result.subtotal,
      message: result.message,
    });
  } catch (error: any) {
    // El errorHandler estandariza la respuesta de error.
    return errorHandler(error, 400);
  }
}
