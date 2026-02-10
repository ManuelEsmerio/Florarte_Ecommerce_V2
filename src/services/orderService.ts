// src/services/orderService.ts
import { orderRepository } from '../repositories/orderRepository';
import { mapDbOrderToOrder, mapDbOrderItemsToOrderItems } from '../mappers/orderMapper';
import type { Order, OrderItem, OrderStatus } from '@/lib/definitions';
// import { dbWithAudit } from '@/lib/db';
import { getPublicUrlForPath } from '@/utils/file-utils';

type InitializeCheckoutParams = {
    userId: number;
    sessionId: string | null;
    addressId: number;
    couponCode: string | null;
    deliveryDate: string;
    deliveryTimeSlot: string;
    dedication: string;
    isAnonymous: boolean;
    signature: string;
    deliveryNotes?: string;
    gateway: string;
    currency?: string;
}

const dbWithAudit = async <T>(userId: number, fn: () => Promise<T>): Promise<T> => fn();

/**
 * Servicio para gestionar la lógica de negocio de los pedidos.
 */
export const orderService = {
  async getAllOrdersForAdmin(filters: { search: string, status: string[], page: number, limit: number, from?: string, to?: string }) {
    const { orders: dbOrders, total } = await orderRepository.findAllForAdmin(filters);
    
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
                name: row.product_name,
                image: getPublicUrlForPath(row.product_image),
            });
        }
    }

    return Array.from(ordersMap.values());
  },
  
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
  
  async updateOrderStatus(orderId: number, newStatus: OrderStatus, payload: { deliveryDriverId?: number, deliveryNotes?: string }, editorId: number): Promise<boolean> {
    return dbWithAudit(editorId, async () => {
        const updated = await orderRepository.update(orderId, {
            status: newStatus,
            delivery_driver_id: payload.deliveryDriverId,
            delivery_notes: payload.deliveryNotes,
        });
        return updated;
    });
  },

  async initializeCheckout(params: InitializeCheckoutParams): Promise<{ orderId: number, total: number, customerEmail: string, orderToken: string }> {
    const result = await orderRepository.initializeCheckout(params);
    
    if (result.result <= 0 || !result.order_id || result.amount_total === null) {
        throw new Error(result.message || 'Error desconocido al iniciar el checkout.');
    }

    return { 
        orderId: result.order_id, 
        total: result.amount_total,
        customerEmail: result.customer_email || '',
        orderToken: result.order_token || '',
    };
  },
  
  async finalizeOrderFromWebhook(params: {
    orderId: number;
    gateway: string;
    transactionId: string | null;
    status: 'exitoso' | 'fallido';
    amountCaptured: number;
    currency: string;
    rawEvent: string;
  }) {
    const result = await orderRepository.finalizePayment(params);

    if (result.result <= 0) {
      if (result.result === -1) {
        console.log(`Webhook para order_id ${params.orderId} ya fue procesado. Ignorando.`);
        return { success: true, orderId: result.orderId, message: result.message };
      }
      throw new Error(`Error al finalizar el pago: ${result.message}`);
    }

    return { success: true, orderId: result.orderId, message: result.message };
  },
};
