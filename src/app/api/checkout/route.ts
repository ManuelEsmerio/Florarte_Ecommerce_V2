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
    
    // Por ahora, usamos el flujo de prueba.
    // Para producción, cambiar a orderService.createFullOrderReal y pasar los detalles del pago.
    const { newOrderId } = await orderService.createFullOrderTest({
        userId: orderData.userId,
        sessionId: orderData.sessionId,
        addressId: orderData.addressId,
        couponCode: orderData.couponCode,
        pointsToRedeem: orderData.pointsToRedeem || 0,
        deliveryDate: orderData.deliveryDate,
        deliveryTimeSlot: orderData.deliveryTimeSlot,
        dedication: orderData.dedication,
        isAnonymous: orderData.isAnonymous,
        signature: orderData.signature,
        deliveryNotes: orderData.deliveryNotes,
    });
    
    /*
    // EJEMPLO DE LLAMADA AL SP REAL (CUANDO SE INTEGRE LA PASARELA DE PAGO)
    const { newOrderId } = await orderService.createFullOrderReal({
        userId: orderData.userId,
        sessionId: orderData.sessionId,
        addressId: orderData.addressId,
        couponCode: orderData.couponCode,
        pointsToRedeem: orderData.pointsToRedeem || 0,
        deliveryDate: orderData.deliveryDate,
        deliveryTimeSlot: orderData.deliveryTimeSlot,
        dedication: orderData.dedication,
        isAnonymous: orderData.isAnonymous,
        signature: orderData.signature,
        deliveryNotes: orderData.deliveryNotes,
        paymentMethod: 'stripe', // O el método que se use
        paymentTxnId: 'pi_...', // El ID que devuelva la pasarela
        paymentAmount: 1234.56, // El total final calculado
    });
    */

    return successResponse({ orderId: newOrderId }, 201);
  } catch (error) {
    if (error instanceof ZodError) {
      return errorHandler(error, 400);
    }
    console.error('[API_CHECKOUT_POST_ERROR]', error);
    return errorHandler(error);
  }
}
