// src/repositories/cartRepository.ts
import db from '@/lib/db';
import type { DbCartItem } from '@/lib/definitions';
import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

type AddItemParams = {
  sessionId: string;
  userId: number | null;
  productId: number;
  variantId: number | null;
  quantity: number;
  unitPrice: number;
  deliveryDate: string;
  deliveryTime: string;
};

type FindItemParams = {
  userId: number | null;
  sessionId: string;
  productId: number;
  variantId: number | null;
}

export const cartRepository = {
  async findByUserIdOrSessionId(userId: number | null, sessionId: string): Promise<DbCartItem[]> {
    let sql = `
      SELECT 
        ci.id, ci.session_id, ci.user_id, ci.product_id, ci.variant_id, ci.quantity, ci.unit_price, ci.custom_photo_url,
        p.name as product_name, p.slug as product_slug, p.code as product_code,
        pi.image_url as product_image,
        pv.name as variant_name, pv.price as variant_price, pv.sale_price as variant_sale_price
      FROM cart_items_stage ci
      JOIN products p ON ci.product_id = p.id
      LEFT JOIN product_images pi ON p.id = pi.product_id AND pi.is_primary = 1
      LEFT JOIN product_variants pv ON ci.variant_id = pv.id
    `;
    
    if (userId) {
      sql += ' WHERE ci.user_id = ?';
    } else {
      sql += ' WHERE ci.session_id = ? AND ci.user_id IS NULL';
    }
    const [rows] = await db.query<RowDataPacket[]>(sql, [userId || sessionId]);
    return rows as DbCartItem[];
  },

  async findItem({ userId, sessionId, productId, variantId }: FindItemParams): Promise<DbCartItem | null> {
    let sql = 'SELECT * FROM cart_items_stage WHERE product_id = ? AND variant_id <=> ?';
    const params: (string | number | null)[] = [productId, variantId];

    if (userId) {
      sql += ' AND user_id = ?';
      params.push(userId);
    } else {
      sql += ' AND session_id = ? AND user_id IS NULL';
      params.push(sessionId);
    }
    sql += ' LIMIT 1';

    const [rows] = await db.query<RowDataPacket[]>(sql, params);
    return (rows[0] as DbCartItem) || null;
  },
  
  async findItemById(itemId: number): Promise<DbCartItem | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM cart_items_stage WHERE id = ?', [itemId]);
    return (rows[0] as DbCartItem) || null;
  },

  async addItem(params: AddItemParams): Promise<number> {
    const { sessionId, userId, productId, variantId, quantity, unitPrice, deliveryDate, deliveryTime } = params;
    const sql = `
      INSERT INTO cart_items_stage (session_id, user_id, product_id, variant_id, quantity, unit_price, delivery_date, delivery_time)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?);
    `;
    const [result] = await db.query<ResultSetHeader>(sql, [sessionId, userId, productId, variantId, quantity, unitPrice, deliveryDate, deliveryTime]);
    return result.insertId;
  },

  async updateItemQuantity(itemId: number, quantity: number): Promise<boolean> {
    const sql = `UPDATE cart_items_stage SET quantity = ? WHERE id = ?;`;
    const [result] = await db.query<ResultSetHeader>(sql, [quantity, itemId]);
    return result.affectedRows > 0;
  },

  async removeItem(itemId: number): Promise<boolean> {
    const sql = `DELETE FROM cart_items_stage WHERE id = ?;`;
    const [result] = await db.query<ResultSetHeader>(sql, [itemId]);
    return result.affectedRows > 0;
  },

  async clearCart(sessionId: string, userId: number | null): Promise<boolean> {
    let sql = 'DELETE FROM cart_items_stage WHERE ';
    const params = userId ? [userId] : [sessionId];
    sql += userId ? 'user_id = ?' : 'session_id = ? AND user_id IS NULL';
    
    const [result] = await db.query<ResultSetHeader>(sql, params);
    return result.affectedRows > 0;
  },

  async mergeCart(sessionId: string, userId: number): Promise<void> {
    const sql = `UPDATE cart_items_stage SET user_id = ?, session_id = ? WHERE session_id = ? AND user_id IS NULL;`;
    await db.query(sql, [userId, `merged_${sessionId}`, sessionId]);
  }
};
