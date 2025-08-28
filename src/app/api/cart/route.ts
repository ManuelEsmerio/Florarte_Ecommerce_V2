
// src/app/api/cart/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { getIdentity } from '@/utils/request-utils';
import { cartService } from '@/services/cartService';
import { v4 as uuidv4 } from 'uuid';

const CART_SESSION_COOKIE = 'cart_session_id';

/**
 * GET /api/cart
 * Obtiene el contenido del carrito para la sesión/usuario actual.
 */
export async function GET(req: NextRequest) {
  try {
    let { userId, sessionId } = await getIdentity(req);
    let response: NextResponse | undefined;
    
    // Si no hay usuario y no hay sesión, es un nuevo invitado, creamos la sesión.
    if (!userId && !sessionId) {
      sessionId = uuidv4();
      response = new NextResponse(); // Preparamos la respuesta para setear la cookie
       response.cookies.set({
        name: CART_SESSION_COOKIE,
        value: sessionId,
        httpOnly: true,
        secure: process.env.NODE_ENV !== 'development',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, // 30 días
        path: '/',
      });
    }

    if (!sessionId && !userId) {
      // Si aún no hay identificador, devolvemos un carrito vacío.
      return successResponse({ items: [], totalItems: 0, subtotal: 0 }, 200, response);
    }

    const cartContents = await cartService.getCartContents({
      userId: userId,
      sessionId: sessionId,
    });
    
    // Si se creó una nueva sesión, la respuesta se pasa para establecer la cookie.
    return successResponse(cartContents, 200, response);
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

    if (!sessionId && !userId) {
      // Este error ya no debería ocurrir gracias a la lógica del GET, pero lo mantenemos como salvaguarda.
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
