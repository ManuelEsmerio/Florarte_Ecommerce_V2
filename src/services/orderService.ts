// src/services/orderService.ts
import { orderRepository } from '@/repositories/orderRepository';
import { mapDbOrderToOrder, mapDbOrderItemsToOrderItems } from '@/mappers/orderMapper';
import type { Order, OrderStatus } from '@/lib/definitions';
import { getPublicUrlForPath } from '@/utils/file-utils';
import db from '@/lib/db';

type CreateOrderParams = {
    userId: number;
    sessionId: string;
    addressId: number;
    couponCode: string | null;
    pointsToRedeem: number;
    paymentMethod: string;
    paymentAmount: number;
    paymentTxnId: string;
    deliveryDate: string;
    deliveryTimeSlot: string;
    dedication: string;
    isAnonymous: boolean;
    signature: string;
    deliveryNotes?: string;
}

export const orderService = {
  /**
   * Obtiene todos los pedidos para el panel de administración.
   */
  async getAllOrdersForAdmin(filters: { search: string, status: string[] }): Promise<Order[]> {
    const dbOrders = await orderRepository.findAllForAdmin(filters);
    return dbOrders.map(row => ({
      id: row.id,
      delivery_date: row.delivery_date,
      total: row.total,
      status: row.status,
      customerName: row.customerName,
      customerEmail: row.customerEmail,
    } as Order));
  },
  
  /**
   * Obtiene los detalles completos de un pedido.
   */
  async getOrderDetails(orderId: number): Promise<Order | null> {
    const dbOrder = await orderRepository.findDetailsById(orderId);
    if (!dbOrder) {
      return null;
    }
    
    const dbItems = await orderRepository.findItemsByOrderId(orderId);

    const order = mapDbOrderToOrder(dbOrder);
    order.shippingAddress = dbOrder.shipping_address;
    order.items = mapDbOrderItemsToOrderItems(dbItems);
    order.deliveryDriverName = dbOrder.delivery_driver_name;
    
    return order;
  },
  
  /**
   * Actualiza el estado de un pedido y/o asigna un repartidor.
   */
  async updateOrderStatus(orderId: number, status: OrderStatus, payload: { deliveryDriverId?: number, deliveryNotes?: string }, editorId: number): Promise<boolean> {
    return db.executeWithAudit(editorId, (conn) => {
        return conn.query<ResultSetHeader>(
            'UPDATE orders SET status = ?, delivery_driver_id = ?, delivery_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [status, payload.deliveryDriverId, payload.deliveryNotes, orderId]
        ).then(([result]) => result.affectedRows > 0);
    });
  },

  /**
   * Crea una orden completa usando el Stored Procedure
   */
  async createFullOrder(params: CreateOrderParams) {
    const { 
        userId, addressId, sessionId, deliveryDate, deliveryTimeSlot, dedication, isAnonymous,
        signature, deliveryNotes, couponCode, pointsToRedeem, paymentMethod, paymentAmount, paymentTxnId
    } = params;

    const result = await db.executeWithAudit(userId, (conn) =>
        orderRepository.createFullOrder({
            p_user_id: userId,
            p_address_id: addressId,
            p_session_id: sessionId,
            p_delivery_date: deliveryDate,
            p_delivery_time_slot: deliveryTimeSlot,
            p_dedication: dedication,
            p_is_anonymous: isAnonymous,
            p_signature: signature,
            p_delivery_notes: deliveryNotes || '',
            p_coupon_code: couponCode,
            p_points_to_redeem: pointsToRedeem,
            p_payment_method: paymentMethod,
            p_payment_txn_id: paymentTxnId,
            p_payment_amount: paymentAmount,
            p_payment_status: 'exitoso' // Asumimos éxito para la simulación
        })
    );

    if (result.errorCode !== 0) {
        throw new Error(result.errorMessage);
    }

    return { newOrderId: result.orderId };
  }
};
