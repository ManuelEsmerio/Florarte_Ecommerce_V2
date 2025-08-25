// src/repositories/orderRepository.ts
import db from '@/lib/db';
import type { RowDataPacket, OkPacket, FieldPacket, ResultSetHeader } from 'mysql2/promise';
import type { Order as DbOrder, OrderStatus } from '@/lib/definitions'; 

type CreateOrderProcParams = {
    p_user_id: number;
    p_address_id: number;
    p_session_id: string;
    p_delivery_date: string;
    p_delivery_time_slot: string;
    p_dedication: string;
    p_is_anonymous: boolean;
    p_signature: string;
    p_delivery_notes: string;
    p_coupon_code: string | null;
    p_points_to_redeem: number;
    p_payment_method: string;
    p_payment_txn_id: string;
    p_payment_amount: number;
    p_payment_status: 'pendiente' | 'exitoso' | 'fallido';
}

export const orderRepository = {
  /**
   * Encuentra todos los pedidos de un usuario que no están en estado 'entregado' o 'cancelado'.
   * @param userId El ID del usuario en la base de datos.
   * @returns Una promesa que resuelve a un array de pedidos activos.
   */
  async findActiveOrdersByUserId(userId: number): Promise<DbOrder[]> {
    const sql = `
      SELECT * FROM orders 
      WHERE user_id = ? AND status NOT IN ('entregado', 'cancelado')
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [userId]);
    return rows as DbOrder[];
  },

  /**
   * Obtiene todos los pedidos para el panel de administración.
   */
  async findAllForAdmin(filters: { search: string, status: string[] }): Promise<any[]> {
    let sql = `
      SELECT 
        o.id, o.delivery_date, o.total, o.status,
        u.name as customerName, u.email as customerEmail
      FROM orders o
      JOIN users u ON o.user_id = u.id
    `;
    const params: (string | number)[] = [];
    const whereClauses: string[] = [];

    if (filters.search) {
      whereClauses.push('(u.name LIKE ? OR u.email LIKE ? OR o.id = ?)');
      params.push(`%${filters.search}%`, `%${filters.search}%`, Number(filters.search) || 0);
    }

    if (filters.status.length > 0 && filters.status[0] !== '') {
       whereClauses.push('o.status IN (?)');
       params.push(filters.status);
    }
    
    if (whereClauses.length > 0) {
        sql += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    sql += ' ORDER BY o.created_at DESC';
    
    const [rows] = await db.query<RowDataPacket[]>(sql, params);
    return rows as any[];
  },

  /**
   * Obtiene los detalles completos de un pedido por su ID.
   */
  async findDetailsById(orderId: number): Promise<any | null> {
    const sql = `
        SELECT 
            o.*,
            u.name as customer_name,
            u.email as customer_email,
            c.code as coupon_code,
            d.name as delivery_driver_name,
            CONCAT(a.street_name, ' ', a.street_number, IF(a.interior_number IS NOT NULL, CONCAT(', int. ', a.interior_number), ''), ', ', a.neighborhood, ', ', a.city, ', ', a.state, ', CP ', a.postal_code) as shipping_address
        FROM orders o
        JOIN users u ON o.user_id = u.id
        LEFT JOIN coupons c ON o.coupon_id = c.id
        LEFT JOIN shipping_addresses a ON o.address_id = a.id
        LEFT JOIN users d ON o.delivery_driver_id = d.id
        WHERE o.id = ?;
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
            oi.id, oi.order_id, oi.product_id, oi.quantity, oi.price,
            p.name as product_name,
            (SELECT image_url FROM product_images WHERE product_id = oi.product_id AND is_primary = 1 LIMIT 1) as product_image
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [orderId]);
    return rows;
  },
  
  async updateStatus(orderId: number, status: OrderStatus, deliveryDriverId?: number, deliveryNotes?: string): Promise<boolean> {
    const sql = `UPDATE orders SET status = ?, delivery_driver_id = ?, delivery_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    const [result] = await db.query<ResultSetHeader>(sql, [status, deliveryDriverId, deliveryNotes, orderId]);
    return result.affectedRows > 0;
  },

  /**
   * Ejecuta el Stored Procedure para crear una orden completa.
   */
  async createFullOrder(params: CreateOrderProcParams): Promise<{ orderId: number | null, errorCode: number, errorMessage: string }> {
      const sql = `
          CALL CreateOrderV5(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, @order_id, @error_code, @error_message)
      `;
      
      // Valores de configuración que podrían venir de una tabla de config en el futuro
      const POINT_VALUE = 0.05; // $0.05 MXN por punto
      const MONEY_PER_POINT = 10; // 1 punto por cada $10 MXN gastados netos

      await db.query(sql, [
          params.p_user_id, params.p_address_id, params.p_session_id, params.p_delivery_date,
          params.p_delivery_time_slot, params.p_dedication, params.p_is_anonymous, params.p_signature,
          params.p_delivery_notes, params.p_coupon_code, params.p_points_to_redeem,
          POINT_VALUE, MONEY_PER_POINT,
          params.p_payment_method, params.p_payment_txn_id, params.p_payment_amount, params.p_payment_status
      ]);

      const [result] = await db.query<RowDataPacket[]>('SELECT @order_id as orderId, @error_code as errorCode, @error_message as errorMessage');
      
      return {
          orderId: result[0].orderId,
          errorCode: result[0].errorCode,
          errorMessage: result[0].errorMessage,
      };
  }
};
