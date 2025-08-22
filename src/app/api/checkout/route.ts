// src/app/api/checkout/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { getDecodedToken, UserSession } from '@/utils/auth';
import { getSessionId } from '@/utils/session';
import { orderService } from '@/services/orderService';
import { ZodError } from 'zod';

/**
 * POST /api/checkout
 * Endpoint protegido para procesar la finalización de una compra.
 */
export async function POST(req: NextRequest) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) {
      return errorHandler(new Error('Acceso denegado. Se requiere autenticación.'), 401);
    }

    const sessionId = getSessionId(req);
    const body = await req.json();

    const orderData = {
        userId: session.dbId,
        sessionId,
        ...body
    };
    
    const { newOrderId } = await orderService.createFullOrder(orderData);

    return successResponse({ orderId: newOrderId }, 201);
  } catch (error) {
    if (error instanceof ZodError) {
      return errorHandler(error, 400);
    }
    console.error('[API_CHECKOUT_POST_ERROR]', error);
    return errorHandler(error);
  }
}
