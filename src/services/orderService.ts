// src/services/orderService.ts
import { orderRepository } from '../repositories/orderRepository';
import { mapDbOrderToOrder, mapDbOrderItemsToOrderItems } from '../mappers/orderMapper';
import type { Order, OrderItem, OrderStatus } from '@/lib/definitions';
import { dbWithAudit } from '@/lib/db';
import type { PoolConnection, ResultSetHeader } from 'mysql2/promise';
import { getPublicUrlForPath } from '@/utils/file-utils';

type CreateOrderParams = {
    userId: number;
    sessionId: string | null;
    addressId: number;
    couponCode: string | null;
    pointsToRedeem: number;
    paymentMethod?: string;
    paymentAmount?: number;
    paymentTxnId?: string;
    paymentStatusCode?: 'pendiente' | 'exitoso' | 'fallido';
    deliveryDate: string;
    deliveryTimeSlot: string;
    dedication: string;
    isAnonymous: boolean;
    signature: string;
    deliveryNotes?: string;
}

/**
 * Servicio para gestionar la lógica de negocio de los pedidos.
 */
export const orderService = {
  /**
   * Obtiene todos los pedidos para el panel de administración, aplicando filtros si es necesario.
   * @param filters - Opciones de filtrado como término de búsqueda y estado.
   * @returns Una promesa que resuelve a un objeto con los pedidos y el total de registros.
   */
  async getAllOrdersForAdmin(filters: { search: string, status: string[], page: number, limit: number }) {
    const [dbOrders, total] = await Promise.all([
        orderRepository.findAllForAdmin(filters),
        orderRepository.countAllForAdmin(filters)
    ]);
    
    const orders = dbOrders.map(row => ({
      id: row.id,
      delivery_date: new Date(row.delivery_date).toISOString(),
      delivery_time_slot: row.delivery_time_slot,
      total: row.total,
      subtotal: row.subtotal,
      shipping_cost: row.shipping_cost,
      coupon_discount: row.coupon_discount,
      couponCode: row.coupon_code,
      status: row.status,
      customerName: row.customerName,
      customerEmail: row.customerEmail,
      deliveryDriverName: row.deliveryDriverName,
      created_at: new Date(row.created_at).toISOString(),
    } as Order));

    return { orders, total };
  },
  
  async getOrdersForUser(userId: number): Promise<Order[]> {
    const dbRows = await orderRepository.findUserOrdersWithItems(userId);
    const ordersMap = new Map<number, Order>();

    for (const row of dbRows) {
        if (!ordersMap.has(row.id)) {
            ordersMap.set(row.id, {
                id: row.id,
                user_id: row.user_id,
                customerName: row.customer_name,
                customerEmail: row.customer_email,
                address_id: row.address_id,
                status: row.status,
                subtotal: parseFloat(row.subtotal),
                total: parseFloat(row.total),
                shippingAddress: row.shipping_address,
                delivery_date: new Date(row.delivery_date).toISOString(),
                delivery_time_slot: row.delivery_time_slot,
                dedication: row.dedication,
                signature: row.signature,
                is_anonymous: !!row.is_anonymous,
                created_at: new Date(row.created_at).toISOString(),
                updated_at: new Date(row.updated_at).toISOString(),
                items: [],
                hasReview: !!row.testimonial_id,
                testimonial: row.testimonial_id ? {
                    id: row.testimonial_id,
                    rating: row.testimonial_rating,
                    comment: row.testimonial_comment,
                    status: row.testimonial_status,
                } : undefined,
            } as Order);
        }

        const order = ordersMap.get(row.id)!;
        if (row.order_item_id && !order.items?.some(item => item.id === row.order_item_id)) {
            order.items!.push({
                id: row.order_item_id,
                product_id: row.product_id,
                quantity: row.quantity,
                price: parseFloat(row.unit_price),
                name: row.product_name, // Corrected from product_name
                image: getPublicUrlForPath(row.product_image),
            });
        }
    }

    return Array.from(ordersMap.values());
  },
  
  /**
   * Obtiene los detalles completos de un pedido específico por su ID.
   * Enriquece el objeto del pedido con sus artículos, dirección de envío, etc.
   * @param orderId - El ID del pedido a obtener.
   * @returns Una promesa que resuelve a un objeto Order completo, o null si no se encuentra.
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
    if(dbOrder.delivery_driver_profile_pic) {
        (order as any).deliveryDriverProfilePic = getPublicUrlForPath(dbOrder.delivery_driver_profile_pic);
    }
    order.couponCode = dbOrder.coupon_code;
    order.coupon_discount = dbOrder.coupon_discount;
    order.delivered_at = dbOrder.delivered_at;
    order.delivery_notes = dbOrder.delivery_notes;
    order.recipientName = dbOrder.recipient_name;
    order.recipientPhone = dbOrder.recipient_phone;
    
    return order;
  },
  
  /**
   * Actualiza el estado de un pedido y/o asigna un repartidor.
   * La operación se envuelve en una transacción auditada.
   * @param orderId - El ID del pedido a actualizar.
   * @param statusId - El nuevo ID del estado del pedido.
   * @param payload - Un objeto que puede contener el ID del repartidor y notas de entrega.
   * @param editorId - El ID del administrador que realiza la edición.
   * @returns Una promesa que resuelve a `true` si la actualización fue exitosa.
   */
  async updateOrderStatus(orderId: number, statusId: number, payload: { deliveryDriverId?: number, deliveryNotes?: string }, editorId: number): Promise<boolean> {
    return dbWithAudit(editorId, (conn: PoolConnection) => {
        return conn.query<ResultSetHeader>(
            'UPDATE orders SET order_status_id = ?, delivery_driver_id = ?, delivery_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [statusId, payload.deliveryDriverId, payload.deliveryNotes, orderId]
        ).then(([result]) => result.affectedRows > 0);
    });
  },

  /**
   * Crea una orden completa usando un Stored Procedure de prueba que simula un pago.
   * No requiere detalles de pago reales.
   * @param params - Los datos necesarios para crear la orden.
   * @returns Una promesa que resuelve al ID de la nueva orden.
   */
  async createFullOrderTest(params: CreateOrderParams) {
    const { 
        userId, addressId, sessionId, deliveryDate, deliveryTimeSlot, dedication, isAnonymous,
        signature, deliveryNotes, couponCode, pointsToRedeem
    } = params;

    const spParams = {
        p_user_id: userId,
        p_address_id: addressId,
        p_cart_session_id: sessionId,
        p_coupon_code: couponCode,
        p_points_to_redeem: pointsToRedeem,
        p_delivery_date: deliveryDate,
        p_delivery_time_slot: deliveryTimeSlot,
        p_dedication: dedication,
        p_is_anonymous: isAnonymous,
        p_signature: signature,
        p_delivery_notes: deliveryNotes || '',
        p_payment_method: params.paymentMethod || 'tarjeta',
        p_payment_transaction_id: params.paymentTxnId || 'TXN_PENDIENTE',
        p_payment_status_code: params.paymentStatusCode || 'pendiente' as const,
    };
    
    const result = await dbWithAudit(userId, (conn) =>
        orderRepository.finalizeOrderTest(spParams)
    );
    
    if (result.result <= 0) {
        throw new Error(result.message);
    }

    return { newOrderId: result.orderId };
  },

  /**
   * Crea una orden completa usando un Stored Procedure real, incluyendo detalles de pago.
   * @param params - Los datos necesarios para crear la orden, incluyendo información del pago.
   * @returns Una promesa que resuelve al ID de la nueva orden.
   */
  async createFullOrderReal(params: CreateOrderParams) {
    const { 
        userId, addressId, sessionId, deliveryDate, deliveryTimeSlot, dedication, isAnonymous,
        signature, deliveryNotes, couponCode, pointsToRedeem, paymentMethod, paymentAmount, paymentTxnId, paymentStatusCode
    } = params;

    if (!paymentMethod || !paymentAmount || !paymentTxnId || !paymentStatusCode) {
      throw new Error("Faltan detalles del pago para crear una orden real.");
    }

    const result = await dbWithAudit(userId, (conn) =>
        orderRepository.finalizeOrderReal({
            p_user_id: userId,
            p_address_id: addressId,
            p_cart_session_id: sessionId,
            p_coupon_code: couponCode,
            p_points_to_redeem: pointsToRedeem,
            p_delivery_date: deliveryDate,
            p_delivery_time_slot: deliveryTimeSlot,
            p_dedication: dedication,
            p_is_anonymous: isAnonymous,
            p_signature: signature,
            p_delivery_notes: deliveryNotes || '',
            p_payment_method: paymentMethod,
            p_payment_transaction_id: paymentTxnId,
            p_payment_amount: paymentAmount,
            p_payment_status_code: paymentStatusCode,
        })
    );

    if (result.result <= 0) {
        throw new Error(result.message);
    }

    return { newOrderId: result.orderId };
  }
};
