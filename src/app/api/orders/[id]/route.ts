

import { NextRequest } from 'next/server';
import { orderService } from '@/lib/services/order.service';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { getDecodedToken, isAdmin } from '@/lib/utils/auth';
import { emailService } from '@/lib/services/email.service';

type RouteParams = {
    params: {
        id: string;
    }
}

// GET /api/orders/[id] - Get a single order by ID
export async function GET(req: NextRequest, { params }: RouteParams) {
    const decodedToken = await getDecodedToken(req);
    const orderId = Number(params.id);
    if (!decodedToken || !decodedToken.dbId) {
        return errorHandler(new Error('No autorizado'), 401);
    }

    try {
        const order = await orderService.getOrderById(orderId);
        if (!order) {
            return errorHandler(new Error('Pedido no encontrado'), 404);
        }

        // Ensure user can only see their own orders, but admin can see any.
        if (order.user_id !== decodedToken.dbId && decodedToken.role !== 'admin') {
            return errorHandler(new Error('Acceso denegado a este pedido.'), 403);
        }

        return successResponse(order);
    } catch (error) {
        return errorHandler(error);
    }
}

// PUT /api/orders/[id] - Update order status (Admin only)
export async function PUT(req: NextRequest, { params }: RouteParams) {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || decodedToken.role !== 'admin' || !decodedToken.dbId) {
        return errorHandler(new Error('No autorizado'), 401);
    }
    try {
        const { status, delivery_driver_id, delivery_notes } = await req.json();
        if (!status) {
             return errorHandler(new Error('El estado es requerido'), 400);
        }
        
        const updatedOrder = await orderService.updateOrderStatus(Number(params.id), status, decodedToken.dbId, {
            deliveryDriverId: delivery_driver_id,
            deliveryNotes: delivery_notes
        });

        if (!updatedOrder) {
            return errorHandler(new Error('No se pudo actualizar el pedido'), 500);
        }

        // Send email notification to user about the status update
        try {
            await emailService.sendOrderStatusUpdate(updatedOrder.customerEmail, updatedOrder);
        } catch (emailError) {
            console.error(`Failed to send status update email for order ${updatedOrder.id}:`, emailError);
            // We don't block the response for this, just log it.
        }

        return successResponse({ message: 'Estado del pedido actualizado' });
    } catch (error) {
        return errorHandler(error);
    }
}


// POST /api/orders/[id] - Resend status update email (Admin only)
export async function POST(req: NextRequest, { params }: RouteParams) {
  if (!await isAdmin(req)) {
    return errorHandler(new Error('No autorizado'), 403);
  }
  
  try {
    const orderId = Number(params.id);
    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return errorHandler(new Error('Pedido no encontrado'), 404);
    }

    await emailService.sendOrderStatusUpdate(order.customerEmail, order);

    return successResponse({ message: `Actualización para el pedido ORD${orderId} enviada a ${order.customerEmail}.` });
  } catch (error) {
    return errorHandler(error);
  }
}
