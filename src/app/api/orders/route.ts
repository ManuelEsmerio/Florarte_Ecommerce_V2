
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/lib/utils/api-utils';
import { getDecodedToken } from '@/lib/utils/auth';
import { orderService } from '@/lib/services/order.service';

// GET /api/orders
export async function GET(req: NextRequest) {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || !decodedToken.dbId) {
        return errorHandler(new Error('No autorizado'), 401);
    }

    try {
        if (decodedToken.role === 'admin') {
            const { searchParams } = new URL(req.url);
            const page = parseInt(searchParams.get('page') || '1', 10);
            const limit = parseInt(searchParams.get('limit') || '10', 10);
            const sortBy = searchParams.get('sortBy') || 'created_at';
            const sortOrder = (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc';
            const customerName = searchParams.get('customerName') || undefined;
            const status = searchParams.getAll('status');

            const result = await orderService.getAllOrders({
                page,
                limit,
                sortBy,
                sortOrder,
                customerName,
                status,
            });
            return successResponse(result);
        } else {
             // For customers, we fetch all orders without pagination for now.
             // This could be updated if a customer has a very large order history.
            const orders = await orderService.getOrdersByUserId(decodedToken.dbId);
            return successResponse({ orders, total: orders.length });
        }
            
    } catch (error) {
        return errorHandler(error);
    }
}
