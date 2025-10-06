// src/repositories/orderRepository.ts
import db from '@/lib/db';
import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

type FinalizeOrderTestParams = {
    p_user_id: number;
    p_address_id: number;
    p_cart_session_id: string | null;
    p_coupon_code: string | null;
    p_points_to_redeem: number;
    p_delivery_date: string;
    p_delivery_time_slot: string;
    p_dedication: string;
    p_is_anonymous: boolean;
    p_signature: string;
    p_delivery_notes: string;
    p_payment_method: string;
    p_payment_transaction_id: string;
    p_payment_status_code: 'pendiente' | 'exitoso' | 'fallido';
}

type FinalizeOrderRealParams = FinalizeOrderTestParams & {
    p_payment_amount: number;
}

type FinalizeResult = {
    orderId: number | null;
    result: number;
    message: string;
}

export const orderRepository = {
  /**
   * Obtiene todos los pedidos para el panel de administración.
   */
  async findAllForAdmin(filters: { search: string, status: string[], page: number, limit: number }): Promise<any[]> {
    let sql = `
      SELECT 
        o.id, o.delivery_date, o.total, o.subtotal, o.shipping_cost, o.coupon_discount,
        os.code as status,
        u.name as customerName, u.email as customerEmail,
        d.name as deliveryDriverName,
        c.code as coupon_code,
        o.delivery_time_slot,
        o.created_at
      FROM orders o
      JOIN users u ON o.user_id = u.id
      JOIN order_statuses os ON o.order_status_id = os.id
      LEFT JOIN users d ON o.delivery_driver_id = d.id
      LEFT JOIN coupons c ON o.coupon_id = c.id
    `;
    const params: (string | number | string[])[] = [];
    const whereClauses: string[] = ["o.is_deleted = 0"];

    if (filters.search) {
      whereClauses.push('(u.name LIKE ? OR u.email LIKE ? OR o.id = ?)');
      params.push(`%${filters.search}%`, `%${filters.search}%`, Number(filters.search) || 0);
    }

    if (filters.status.length > 0) {
       whereClauses.push('os.code IN (?)');
       params.push(filters.status);
    }
    
    if (whereClauses.length > 0) {
        sql += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    sql += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
    params.push(filters.limit, (filters.page - 1) * filters.limit);
    
    const [rows] = await db.query<RowDataPacket[]>(sql, params);
    return rows as any[];
  },

  async countAllForAdmin(filters: { search: string, status: string[] }): Promise<number> {
    let sql = 'SELECT COUNT(o.id) as total FROM orders o JOIN users u ON o.user_id = u.id JOIN order_statuses os ON o.order_status_id = os.id';
    const params: (string | number | string[])[] = [];
    const whereClauses: string[] = ["o.is_deleted = 0"];

    if (filters.search) {
      whereClauses.push('(u.name LIKE ? OR u.email LIKE ? OR o.id = ?)');
      params.push(`%${filters.search}%`, `%${filters.search}%`, Number(filters.search) || 0);
    }

    if (filters.status.length > 0) {
       whereClauses.push('os.code IN (?)');
       params.push(filters.status);
    }
    
    if (whereClauses.length > 0) {
        sql += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    const [rows] = await db.query<RowDataPacket[]>(sql, params);
    return rows[0].total;
  },
  
  async findUserOrdersWithItems(userId: number): Promise<any[]> {
    const sql = `
        SELECT
            o.id,
            o.user_id,
            o.address_id,
            o.subtotal,
            o.total,
            o.delivery_date,
            o.delivery_time_slot,
            o.created_at,
            o.updated_at,
            o.dedication,
            o.is_anonymous,
            o.signature,
            u.name as customer_name,
            u.email as customer_email,
            os.code as status,
            oi.id as order_item_id,
            oi.product_id,
            oi.quantity,
            oi.unit_price,
            oi.product_name,
            (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = oi.product_id AND pi.is_primary = 1 LIMIT 1) as product_image,
            t.id as testimonial_id,
            t.rating as testimonial_rating,
            t.comment as testimonial_comment,
            t.status as testimonial_status,
            a.recipient_name,
            CONCAT(a.street_name, ' ', a.street_number, IF(a.interior_number IS NOT NULL, CONCAT(', int. ', a.interior_number), ''), ', ', a.neighborhood, ', ', a.city, ', ', a.state, ', CP ', a.postal_code) as shipping_address,
            a.recipient_phone
        FROM orders o
        JOIN users u ON o.user_id = u.id
        JOIN order_statuses os ON o.order_status_id = os.id
        JOIN addresses a ON o.address_id = a.id
        LEFT JOIN order_items oi ON o.id = oi.order_id AND oi.is_deleted = 0
        LEFT JOIN testimonials t ON o.id = t.order_id AND t.is_deleted = 0
        WHERE o.user_id = ? AND o.is_deleted = 0
        ORDER BY o.created_at DESC, oi.id ASC;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [userId]);
    return rows;
  },

  /**
   * Obtiene los detalles completos de un pedido por su ID.
   */
  async findDetailsById(orderId: number): Promise<any | null> {
    const sql = `
        SELECT 
            o.*,
            os.code as order_status_code,
            u.name as customer_name,
            u.email as customer_email,
            u.phone as customer_phone,
            c.code as coupon_code,
            d.name as delivery_driver_name,
            d.profile_pic_url as delivery_driver_profile_pic,
            a.recipient_name,
            a.recipient_phone,
            CONCAT(a.street_name, ' ', a.street_number, IF(a.interior_number IS NOT NULL, CONCAT(', int. ', a.interior_number), ''), ', ', a.neighborhood, ', ', a.city, ', ', a.state, ', CP ', a.postal_code) as shipping_address
        FROM orders o
        JOIN users u ON o.user_id = u.id
        LEFT JOIN order_statuses os ON o.order_status_id = os.id
        JOIN addresses a ON o.address_id = a.id
        LEFT JOIN coupons c ON o.coupon_id = c.id
        LEFT JOIN users d ON o.delivery_driver_id = d.id
        WHERE o.id = ? AND o.is_deleted = 0;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [orderId]);
    return rows.length > 0 ? rows[0] : null;
  },

  /**
   * Obtiene los items de un pedido específico.
   */
  async findItemsByOrderId(orderId: number): Promise<any[]> {
    const sql = `
        SELECT
            oi.id,
            oi.order_id,
            oi.product_id,
            oi.variant_id,
            oi.quantity,
            oi.unit_price AS price,
            oi.product_name,
            oi.custom_photo_url,
            pv.name as variant_name,
            (
                SELECT pi.image_url
                FROM product_images AS pi
                WHERE pi.product_id = oi.product_id
                ORDER BY pi.is_primary DESC, pi.id ASC
                LIMIT 1
            ) AS product_image
        FROM order_items AS oi
        LEFT JOIN product_variants AS pv ON pv.id = oi.variant_id
        WHERE oi.order_id = ? AND oi.is_deleted = 0;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [orderId]);
    return rows;
  },

  /**
   * Llama al SP de prueba para finalizar la orden con un pago simulado.
   */
  async finalizeOrderTest(params: FinalizeOrderTestParams): Promise<FinalizeResult> {
    const { p_user_id, p_address_id, p_cart_session_id, p_coupon_code, p_points_to_redeem, p_delivery_date, p_delivery_time_slot, p_dedication, p_is_anonymous, p_signature, p_delivery_notes, p_payment_method, p_payment_transaction_id, p_payment_status_code } = params;
    const sql = 'CALL sp_Order_Finalize_Test_Pending(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, @p_out_new_order_id, @p_out_result, @p_out_message)';
    const queryParams = [
        p_user_id, 
        p_address_id, 
        p_cart_session_id, 
        p_coupon_code, 
        p_points_to_redeem, 
        p_delivery_date, 
        p_delivery_time_slot, 
        p_dedication, 
        p_is_anonymous, 
        p_signature, 
        p_delivery_notes,
        p_payment_method,
        p_payment_transaction_id,
        p_payment_status_code
    ];

    await db.query(sql, queryParams);
    
    const [[result]] = await db.query<RowDataPacket[]>('SELECT @p_out_new_order_id as orderId, @p_out_result as result, @p_out_message as message');
    
    return {
      orderId: result.orderId,
      result: Number(result.result),
      message: result.message,
    };
  },

  /**
   * Llama al SP real para finalizar la orden con detalles de pago.
   */
  async finalizeOrderReal(params: FinalizeOrderRealParams): Promise<FinalizeResult> {
    const { p_user_id, p_address_id, p_cart_session_id, p_coupon_code, p_points_to_redeem, p_delivery_date, p_delivery_time_slot, p_dedication, p_is_anonymous, p_signature, p_delivery_notes, p_payment_method, p_payment_transaction_id, p_payment_amount, p_payment_status_code } = params;
    const sql = 'CALL sp_Order_Finalize_Real_Pending(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, @p_out_order_id, @p_out_result, @p_out_message)';

    await db.query(sql, [
        p_user_id, 
        p_address_id, 
        p_cart_session_id, 
        p_coupon_code, 
        p_points_to_redeem, 
        p_delivery_date, 
        p_delivery_time_slot, 
        p_dedication, 
        p_is_anonymous, 
        p_signature, 
        p_delivery_notes, 
        p_payment_method, 
        p_payment_transaction_id, 
        p_payment_amount,
        p_payment_status_code
    ]);

    const [[result]] = await db.query<RowDataPacket[]>('SELECT @p_out_order_id as orderId, @p_out_result as result, @p_out_message as message');

    return {
      orderId: result.orderId,
      result: Number(result.result),
      message: result.message,
    };
  }
};
