// src/app/api/cart/add/route.ts
import { type NextRequest, NextResponse } from 'next/server';
import { cartService } from '@/services/cartService';
import { getIdentity, toIntOrThrow, toIntOrNull } from '@/utils/request-utils';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { v4 as uuidv4 } from 'uuid';

const CART_SESSION_COOKIE = 'cart_session_id';

/**
 * POST /api/cart/add
 * Endpoint para agregar un artículo al carrito.
 */
export async function POST(req: NextRequest) {
  try {
    let { userId, sessionId } = await getIdentity(req);
    let response: NextResponse | undefined;

    // Si no hay usuario logueado y no hay sessionId en la cookie, es un nuevo invitado.
    if (!userId && !sessionId) {
        sessionId = uuidv4();
        // Preparamos una nueva respuesta para poder setear la cookie
        response = new NextResponse();
    }

    const formData = await req.formData();
    
    // Extraer datos del FormData
    const productId = toIntOrThrow(formData.get('productId'), 'productId');
    const quantity = toIntOrThrow(formData.get('quantity'), 'quantity');
    const variantId = toIntOrNull(formData.get('variantId'));
    const deliveryDate = formData.get('deliveryDate') as string | null;
    const deliveryTimeSlot = formData.get('deliveryTimeSlot') as string | null;
    const photoFile = formData.get('customPhotoFile') as File | null;
    
    if (quantity < 1) {
      throw new Error('La cantidad debe ser al menos 1.');
    }
    
    if (!sessionId && !userId) {
        throw new Error("Se requiere una sesión o un usuario para modificar el carrito.");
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
      deliveryDate,
      deliveryTimeSlot,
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
    
    // Si preparamos una respuesta (porque creamos una nueva sesión), la usamos.
    // Si no, creamos una vacía.
    const finalResponse = response || new NextResponse();
    
    // Escribimos el cuerpo de la respuesta de éxito en el objeto finalResponse
    const body = JSON.stringify({
        success: true,
        data: data,
        message: null,
        errorCode: null,
    });
    
    finalResponse.headers.set('Content-Type', 'application/json');

    // Si se generó un nuevo sessionId, lo establecemos en la cookie.
    if (response && sessionId) {
        finalResponse.cookies.set({
            name: CART_SESSION_COOKIE,
            value: sessionId,
            httpOnly: true,
            secure: process.env.NODE_ENV !== 'development',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 30, // 30 días
            path: '/',
        });
    }

    // Devolvemos la respuesta final, que podría contener la nueva cookie.
    return new NextResponse(body, {
        status: 200,
        headers: finalResponse.headers,
        cookies: finalResponse.cookies,
    });

  } catch (error: any) {
    // El errorHandler estandariza la respuesta de error.
    return errorHandler(error, 400);
  }
}
