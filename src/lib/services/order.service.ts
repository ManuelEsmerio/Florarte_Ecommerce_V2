

import db from '../db';
import type { Order, OrderItem, OrderStatus } from '../order-data';
import { couponService } from './coupon.service';
import { differenceInHours, parse } from 'date-fns';
import { format as formatDate } from 'date-fns';
import { es } from 'date-fns/locale';
import type { Testimonial } from '@/lib/definitions';

export interface OrderCreationData {
    userId: number;
    addressId: number;
    couponId?: number | null;
    status: OrderStatus;
    subtotal: number;
    discount?: number;
    shippingCost: number;
    total: number;
    deliveryDate: string; // Expects 'yyyy-MM-dd' format
    deliveryTimeSlot: string;
    dedication?: string;
    isAnonymous: boolean;
    signature?: string;
}

const PLACEHOLDER_IMAGE = 'https://placehold.co/100x100.png';

const allowedStatusTransitions: Record<OrderStatus, OrderStatus[]> = {
    pending: ['processing'],
    processing: ['shipped'],
    shipped: ['delivered'],
    delivered: [],
    cancelled: [],
};

const parseAndFormatDate = (dateString: string): string => {
    // Check if it's already in YYYY-MM-DD format
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return dateString;
    }
    // Try to parse from "d MMM yyyy" format (e.g., "26 jul. 2024")
    try {
        const parsedDate = parse(dateString, 'PPP', new Date(), { locale: es });
        return formatDate(parsedDate, 'yyyy-MM-dd');
    } catch (e) {
        console.error(`Could not parse date: ${dateString}. Falling back to current date.`);
        return formatDate(new Date(), 'yyyy-MM-dd');
    }
}


export const orderService = {
  getAllOrders: async (options: {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    customerName?: string;
    status?: string[];
  }): Promise<{ orders: Order[]; total: number }> => {
    const {
      page = 1,
      limit = 10,
      sortBy = 'created_at',
      sortOrder = 'desc',
      customerName,
      status,
    } = options;
    const offset = (page - 1) * limit;

    let baseQuery = `
      FROM orders o
      JOIN users u ON o.user_id = u.id
      JOIN addresses a ON o.address_id = a.id
      WHERE 1=1
    `;
    const params: (string | number | string[])[] = [];

    if (customerName) {
      baseQuery += ' AND CONCAT(u.first_name, " ", u.last_name) LIKE ?';
      params.push(`%${customerName}%`);
    }

    if (status && status.length > 0) {
      baseQuery += ' AND o.status IN (?)';
      params.push(status);
    }

    // Get total count
    const [countRows] = await db.query(`SELECT COUNT(o.id) as total ${baseQuery}`, params);
    const total = (countRows as any)[0].total;

    // Get paginated data
    const validSortColumns = ['id', 'customerName', 'created_at', 'total', 'status'];
    const tableAlias = ['customerName'].includes(sortBy) ? 'u.' : 'o.';
    const safeSortBy = validSortColumns.includes(sortBy) ? `${sortBy === 'customerName' ? 'u.first_name' : 'o.'+sortBy}` : 'o.created_at';
    const safeSortOrder = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const dataQuery = `
      SELECT 
        o.id, 
        o.user_id, 
        CONCAT(u.first_name, ' ', u.last_name) as customerName,
        u.email as customerEmail,
        o.total, 
        o.status, 
        o.created_at,
        o.delivery_date,
        o.delivery_driver_id,
        CONCAT(a.street_name, ' ', a.street_number, ', ', a.neighborhood, ', ', a.city) as shippingAddress
      ${baseQuery}
      ORDER BY ${safeSortBy} ${safeSortOrder}
      LIMIT ? OFFSET ?
    `;
    
    const [orders] = await db.query(dataQuery, [...params, limit, offset]);

    const mappedOrders = (orders as any[]).map((order: any) => ({
      ...order,
      id: order.id,
      date: new Date(order.created_at).toLocaleDateString('es-MX', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    })) as Order[];

    return { orders: mappedOrders, total };
  },

  getOrderById: async (orderId: number): Promise<Order | null> => {
    const orderQuery = `
      SELECT 
        o.*, 
        CONCAT(u.first_name, ' ', u.last_name) as customerName,
        u.email as customerEmail,
        CONCAT(a.street_name, ' ', a.street_number, ', ', a.neighborhood, ', ', a.city, ', ', a.state, ' ', a.postal_code) as shippingAddress,
        CONCAT(d.first_name, ' ', d.last_name) as deliveryDriverName
      FROM orders o
      JOIN users u ON o.user_id = u.id
      JOIN addresses a ON o.address_id = a.id
      LEFT JOIN users d ON o.delivery_driver_id = d.id
      WHERE o.id = ?
    `;
    const [orderRows] = await db.query(orderQuery, [orderId]);
    const order = (orderRows as any)[0];

    if (!order) return null;

    const itemsQuery = `
      SELECT
        oi.product_id,
        oi.quantity,
        oi.price,
        p.name,
        (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) as image
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `;
    const [items] = await db.query(itemsQuery, [orderId]);

    return {
      ...order,
      id: order.id,
      date: new Date(order.created_at).toLocaleDateString('es-MX'),
      items: (items as any[]).map(item => ({...item, image: item.image || PLACEHOLDER_IMAGE}))
    } as Order;
  },

  updateOrderStatus: async (orderId: number, status: OrderStatus, actorId: number, payload: { deliveryDriverId?: number, deliveryNotes?: string }): Promise<Order | null> => {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      
      const [currentOrderRows] = await connection.query('SELECT status FROM orders WHERE id = ?', [orderId]);
      if ((currentOrderRows as any[]).length === 0) {
        throw new Error('Pedido no encontrado');
      }
      const currentStatus = (currentOrderRows as any)[0].status as OrderStatus;
      
      const allowedTransitions = allowedStatusTransitions[currentStatus] || [];
      if (status !== 'cancelled' && !allowedTransitions.includes(status)) {
        throw new Error(`No se puede cambiar el estado de "${currentStatus}" a "${status}".`);
      }
      
      let updateFields: string[] = ['status = ?'];
      let params: (string | number | undefined | null)[] = [status];

      if (status === 'shipped') {
        if (payload.deliveryNotes) {
            updateFields.push('delivery_notes = ?');
            params.push(payload.deliveryNotes);
            updateFields.push('delivery_driver_id = NULL');
        } else {
            updateFields.push('delivery_driver_id = ?');
            params.push(payload.deliveryDriverId || null);
            updateFields.push('delivery_notes = NULL');
        }
      } else if (status === 'delivered') {
        updateFields.push('delivered_at = NOW()');
      }

      params.push(orderId);

      await connection.query('SET @current_user_id = ?', [actorId]);
      const query = `UPDATE orders SET ${updateFields.join(', ')} WHERE id = ?`;
      const [result] = await connection.query(query, params);
      await connection.query('SET @current_user_id = NULL');
      
      await connection.commit();
      
      if ((result as any).affectedRows > 0) {
        return await orderService.getOrderById(orderId);
      }
      return null;

    } catch(error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },
  
  createOrder: async (orderData: OrderCreationData, items: Omit<OrderItem, 'orderId' | 'id' | 'name' | 'image'>[], connection: any, idempotencyKey: string): Promise<Order> => {
    
    await connection.query('SET @current_user_id = ?', [orderData.userId]);

    const orderQuery = `CALL CreateFullOrderWithDetails(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const itemsJson = JSON.stringify(items);
    
    const formattedDeliveryDate = parseAndFormatDate(orderData.deliveryDate);

    const orderParams = [
        orderData.userId,
        orderData.addressId,
        orderData.couponId,
        orderData.status,
        orderData.subtotal,
        orderData.discount,
        orderData.shippingCost,
        orderData.total,
        formattedDeliveryDate,
        orderData.deliveryTimeSlot,
        orderData.dedication,
        orderData.isAnonymous,
        orderData.signature,
        itemsJson,
        idempotencyKey
    ];

    const [orderResult] = await connection.query(orderQuery, orderParams);
    
    await connection.query('SET @current_user_id = NULL');

    const orderId = (orderResult as any)[0][0].order_id;
    
    if (!orderId) {
        throw new Error("Failed to create order, procedure did not return an ID.");
    }

    const newOrder = await orderService.getOrderById(orderId);

    if (!newOrder) {
        throw new Error('Failed to retrieve the newly created order.');
    }

    return newOrder;
  },

  getOrdersByUserId: async (userId: number): Promise<Order[]> => {
    const query = `
      SELECT
        o.*,
        CONCAT(a.street_name, ' ', a.street_number, ', ', a.neighborhood, ', ', a.city, ', ', a.state, ' ', a.postal_code) as shippingAddress,
        (SELECT code FROM coupons WHERE id = o.coupon_id) as couponCode,
        t.id as testimonial_id,
        t.rating as testimonial_rating,
        t.comment as testimonial_comment,
        t.status as testimonial_status
      FROM orders o
      JOIN addresses a ON o.address_id = a.id
      LEFT JOIN testimonials t ON o.id = t.order_id
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC;
    `;
    const [orderRows] = await db.query(query, [userId]);
    const orders = (orderRows as any[]);

    if (orders.length === 0) {
      return [];
    }
    
    const orderIds = orders.map(o => o.id);
    const itemsQuery = `
      SELECT
        oi.order_id,
        oi.product_id,
        oi.quantity,
        oi.price,
        p.name AS name,
        (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) as image
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id IN (?);
    `;
    const [itemRows] = await db.query(itemsQuery, [orderIds]);
    
    const itemsMap = new Map<number, OrderItem[]>();
    for (const item of (itemRows as any[])) {
        if (!itemsMap.has(item.order_id)) {
            itemsMap.set(item.order_id, []);
        }
        itemsMap.get(item.order_id)!.push({
            ...item,
            image: item.image || PLACEHOLDER_IMAGE,
        } as unknown as OrderItem);
    }
    
    return orders.map(order => ({
      ...order,
      hasReview: !!order.testimonial_id,
      testimonial: order.testimonial_id ? {
        id: order.testimonial_id,
        rating: order.testimonial_rating,
        comment: order.testimonial_comment,
        status: order.testimonial_status
      } : null,
      items: itemsMap.get(order.id) || [],
    }));
  },

  cancelOrder: async (orderId: number, actorId: number, connectionParam?: any): Promise<{ success: boolean; message: string, refundAmount: number }> => {
    const useExternalConnection = !!connectionParam;
    const connection = useExternalConnection ? connectionParam : await db.getConnection();

    if (!useExternalConnection) {
        await connection.beginTransaction();
    }
    
    try {
        await connection.query('SET @current_user_id = ?', [actorId]);

        const orderQuery = `
          SELECT o.* 
          FROM orders o 
          WHERE o.id = ?
        `;
        const [orderRows] = await connection.query(orderQuery, [orderId]);
        const order = (orderRows as any)[0];
        
        if (!order) {
            throw new Error('Pedido no encontrado.');
        }

        const allowedToCancelStatus = ['pending', 'processing', 'shipped'];
        if (!allowedToCancelStatus.includes(order.status)) {
            throw new Error(`Solo los pedidos con estado "Pendiente", "En Proceso" o "En Reparto" pueden ser cancelados.`);
        }
        
        const hoursSinceCreation = differenceInHours(new Date(), new Date(order.created_at));
        
        let refundPercentage = 1.0;
        let refundMessage = 'Cancelación procesada con reembolso completo (100%).';
        
        if (order.status === 'processing' || order.status === 'shipped') {
            refundPercentage = 0.5;
            refundMessage = 'Cancelación procesada con reembolso del 50% porque el pedido ya estaba en preparación o en ruta.';
        } else if (hoursSinceCreation > 24) { // Only for 'pending' now
            throw new Error('No se puede cancelar el pedido porque han pasado más de 24 horas.');
        }
        
        await orderService.updateOrderStatus(orderId, 'cancelled', actorId, {});

        if (order.coupon_id) {
            await couponService.decrementUseCount(order.coupon_id, connection);
        }

        const refundAmount = order.total * refundPercentage;
        
        await connection.query('SET @current_user_id = NULL');
        
        if (!useExternalConnection) {
            await connection.commit();
        }
        
        return { success: true, message: refundMessage, refundAmount };

    } catch(error) {
         if (!useExternalConnection) {
            await connection.rollback();
        }
        console.error("Cancellation error:", error);
        throw error;
    } finally {
         if (!useExternalConnection) {
            connection.release();
        }
    }
  }
};
