
// src/app/api/admin/orders/[id]/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { getDecodedToken, UserSession } from '@/utils/auth';
import { userService } from '@/services/userService';
import { orderService } from '@/services/orderService';
import { ZodError } from 'zod';

interface RouteParams {
  params: { id: string };
}

/**
 * GET /api/admin/orders/[id]
 * Obtiene los detalles completos de un pedido para el panel de administración.
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) {
      return errorHandler(new Error('Acceso denegado.'), 401);
    }
    const user = await userService.getUserById(session.dbId);
    if (user?.role !== 'admin') {
      return errorHandler(new Error('Acceso prohibido.'), 403);
    }

    const orderId = parseInt(params.id, 10);
    const order = await orderService.getOrderDetails(orderId);

    if (!order) {
      return errorHandler(new Error('Pedido no encontrado.'), 404);
    }

    return successResponse(order);
  } catch (error) {
    console.error(`[API_ADMIN_ORDER_GET_ERROR] ID: ${params.id}`, error);
    return errorHandler(error);
  }
}
