
import { NextRequest, NextResponse } from 'next/server';
import { getDecodedToken } from '@/lib/utils/auth';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { orderService } from '@/lib/services/order.service';
import db from '@/lib/db';
import { paymentService } from '@/lib/services/payment.service';

type RouteParams = {
    params: {
        id: string;
    }
}

// POST /api/orders/[id]/cancel
export async function POST(req: NextRequest, { params }: RouteParams) {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || !decodedToken.dbId) {
        return errorHandler(new Error('No autorizado'), 401);
    }
    const orderId = Number(params.id);

    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
        const order = await orderService.getOrderById(orderId);
        if (!order) {
            await connection.rollback();
            return errorHandler(new Error('Pedido no encontrado'), 404);
        }
        
        // Ensure only the user who placed the order or an admin can cancel
        if (order.user_id !== decodedToken.dbId && decodedToken.role !== 'admin') {
             await connection.rollback();
             return errorHandler(new Error('No tienes permiso para cancelar este pedido'), 403);
        }
        
        const [paymentRows] = await connection.query('SELECT * FROM payments WHERE order_id = ? ORDER BY created_at DESC LIMIT 1', [orderId]);
        const payment = (paymentRows as any)[0];
        
        if (!payment) {
            await connection.rollback();
            return errorHandler(new Error('No se encontró información de pago para este pedido.'), 404);
        }

        const result = await orderService.cancelOrder(orderId, decodedToken.dbId, connection);

        if (!result.success) {
            await connection.rollback();
            return errorHandler(new Error(result.message), 400);
        }
        
        // Simulate refund transaction creation
        // In a real app, this would use the real refund transaction ID from the payment gateway
        const simulatedRefundTransactionId = `REFUND_${payment.transaction_id}`;
        await paymentService.createRefund(connection, {
            orderId: orderId,
            paymentId: payment.id,
            amount: result.refundAmount,
            reason: result.message,
            status: 'completed', // Assuming immediate simulation success
            provider: payment.provider,
            providerRefundId: simulatedRefundTransactionId
        });

        await connection.commit();
        return successResponse(result);

    } catch (error) {
        await connection.rollback();
        return errorHandler(error);
    } finally {
        connection.release();
    }
}
