// src/services/orderService.ts
import { orderRepository } from '../repositories/orderRepository';
import { mapDbOrderToOrder, mapDbOrderItemsToOrderItems } from '../mappers/orderMapper';
import type { Order, OrderItem, OrderStatus } from '@/lib/definitions';
import { dbWithAudit } from '@/lib/db';
import type { PoolConnection, ResultSetHeader } from 'mysql2/promise';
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

/**
 * Servicio para gestionar la lógica de negocio de los pedidos.
 */
export const orderService = {
  /**
   * Obtiene todos los pedidos para el panel de administración, aplicando filtros si es necesario.
   * @param filters - Opciones de filtrado como término de búsqueda y estado.
   * @returns Una promesa que resuelve a un objeto con los pedidos y el total de registros.
   */
  async getAllOrdersForAdmin(filters: { search: string, status: string[], page: number, limit: number, from?: string, to?: string }) {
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
   * Inicia el proceso de checkout llamando al SP correspondiente.
   * Este es el primer paso del flujo de pago de 2 fases.
   * @param params - Los datos necesarios para iniciar el checkout.
   * @returns Una promesa que resuelve a los datos devueltos por el SP.
   */
  async initializeCheckout(params: InitializeCheckoutParams): Promise<{ orderId: number, total: number, customerEmail: string, orderToken: string }> {
    const { 
        userId, addressId, sessionId, deliveryDate, deliveryTimeSlot, dedication, isAnonymous,
        signature, deliveryNotes, couponCode, gateway, currency
    } = params;

    const spParams = {
        p_session_id: sessionId,
        p_user_id: userId,
        p_address_id: addressId,
        p_coupon_code_opt: couponCode,
        p_delivery_date: deliveryDate,
        p_delivery_time_slot: deliveryTimeSlot,
        p_dedication: dedication,
        p_is_anonymous: isAnonymous,
        p_signature: signature,
        p_delivery_notes: deliveryNotes || '',
        p_gateway: gateway,
        p_currency: currency || 'mxn',
    };
    
    // sp_Checkout_Init devuelve un resultset, no variables de salida.
    const results = await orderRepository.initializeCheckout(spParams);
    
    const result = results[0]; // El primer (y único) objeto en el array del resultset

    if (result.result <= 0 || !result.order_id || result.amount_total === null) {
        throw new Error(result.message || 'Error desconocido al iniciar el checkout.');
    }

    return { 
        orderId: result.order_id, 
        total: result.amount_total, // El SP debe devolverlo en centavos
        customerEmail: result.customer_email,
        orderToken: result.order_token,
    };
  },
  
  /**
   * Finaliza una orden desde un webhook de pago.
   */
  async finalizeOrderFromWebhook(params: {
    orderId: number;
    gateway: string;
    transactionId: string | null;
    status: 'exitoso' | 'fallido';
    amountCaptured: number;
    currency: string;
    rawEvent: string;
  }) {
    const { orderId, gateway, transactionId, status, amountCaptured, currency, rawEvent } = params;

    const result = await orderRepository.finalizePayment({
      p_order_id_opt: orderId,
      p_gateway: gateway,
      p_intent_id_opt: transactionId, // El ID de la transacción principal
      p_transaction_id_opt: transactionId, // Puede ser el mismo o un ID de cargo específico
      p_status: status,
      p_amount_captured: amountCaptured, // El SP espera centavos
      p_fee_amount_opt: null, // Podría calcularse o venir del evento
      p_currency: currency,
      p_raw_event_json: rawEvent,
    });

    if (result.result <= 0) {
      // El SP ya tiene lógica de idempotencia, así que un resultado de -1 (ya procesado) no es un error fatal.
      if (result.result === -1) {
        console.log(`Webhook para order_id ${orderId} ya fue procesado. Ignorando.`);
        return { success: true, orderId: result.orderId, message: result.message };
      }
      throw new Error(`Error al finalizar el pago (sp_Checkout_Run): ${result.message}`);
    }

    // Aquí se podrían disparar efectos secundarios como el envío de correos de confirmación.

    return { success: true, orderId: result.orderId, message: result.message };
  },
};
