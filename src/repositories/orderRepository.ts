// src/repositories/orderRepository.ts
import db from '@/lib/db';
import type { RowDataPacket } from 'mysql2/promise';
import type { Order as DbOrder } from '@/lib/definitions'; // Asumimos que la definicion de Order es la de la DB

export const orderRepository = {
  /**
   * Encuentra todos los pedidos de un usuario que no están en estado 'entregado' o 'cancelado'.
   * @param userId El ID del usuario en la base de datos.
   * @returns Una promesa que resuelve a un array de pedidos activos.
   */
  async findActiveOrdersByUserId(userId: number): Promise<DbOrder[]> {
    const sql = `
      SELECT * FROM orders 
      WHERE user_id = ? AND status NOT IN ('delivered', 'cancelled')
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
        LEFT JOIN addresses a ON o.address_id = a.id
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
  }
};
