// src/repositories/cartRepository.ts
import db from '@/lib/db';
import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

type GetContentsParams = {
    sessionId: string | null;
    userId: number | null;
}

export const cartRepository = {
  /**
   * Obtiene el contenido detallado y los totales del carrito.
   */
  async getContents({ userId, sessionId }: GetContentsParams): Promise<{ items: any[], totals: { totalItems: number, subtotal: number }, coupon: any | null }> {
    const whereClause = userId ? 'ci.user_id = ?' : 'ci.session_id = ?';
    const whereParam = userId || sessionId;

    if (!whereParam) {
        return { items: [], totals: { totalItems: 0, subtotal: 0 }, coupon: null };
    }

    const itemsSql = `
      SELECT 
          ci.id, ci.product_id, ci.variant_id, ci.quantity, ci.unit_price, ci.custom_photo_url,
          ci.delivery_date, ci.delivery_time_slot,
          p.name AS product_name, p.slug as product_slug, p.sku_short as product_sku_short,
          img.image_url AS product_image,
          v.name AS variant_name, v.sku_short as variant_code,
          (SELECT pvi.image_url FROM product_variant_images pvi WHERE pvi.variant_id = v.id AND pvi.is_primary = 1 LIMIT 1) as variant_image,
          cat.name as category_name, cat.slug as category_slug,
          ci.is_complement, ci.parent_cart_item_id
      FROM cart_items_stage ci
      JOIN products p ON p.id = ci.product_id
      JOIN categories cat ON p.category_id = cat.id
      LEFT JOIN product_variants v ON v.id = ci.variant_id
      LEFT JOIN product_images img ON img.product_id = p.id AND img.is_primary = 1
      WHERE ${whereClause} AND ci.is_deleted = 0;
    `;
    
    const totalsSql = `
      SELECT 
          COALESCE(SUM(quantity), 0) AS totalItems,
          ROUND(COALESCE(SUM(quantity * unit_price), 0), 2) AS subtotal
      FROM cart_items_stage ci
      WHERE ${whereClause} AND ci.is_deleted = 0;
    `;
    
    const couponSql = `
      SELECT c.*
      FROM coupons c
      JOIN cart_coupons_applied cc ON c.id = cc.coupon_id
      WHERE ${ userId ? 'cc.user_id = ?' : 'cc.session_id = ?' }
      LIMIT 1;
    `;

    const [items] = await db.query<RowDataPacket[]>(itemsSql, [whereParam]);
    const [[totals]] = await db.query<RowDataPacket[]>(totalsSql, [whereParam]);
    const [[coupon]] = await db.query<RowDataPacket[]>(couponSql, [whereParam]);
    
    return {
        items: items as any[],
        totals: {
            totalItems: Number(totals.totalItems),
            subtotal: Number(totals.subtotal),
        },
        coupon: coupon || null,
    };
  },

  async findItemById(cartItemId: number): Promise<any | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM cart_items_stage WHERE id = ? AND is_deleted = 0', [cartItemId]);
    return rows[0] || null;
  },

  async findItemsBySessionId(sessionId: string): Promise<any[]> {
    const sql = `
      SELECT product_id, variant_id, quantity, custom_photo_url, delivery_date
      FROM cart_items_stage
      WHERE session_id = ? AND is_deleted = 0;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [sessionId]);
    return rows;
  },

  async findItem(params: { userId: number | null, sessionId: string | null, productId: number, variantId: number | null, parentCartItemId: number | null }): Promise<any | null> {
    const { userId, sessionId, productId, variantId, parentCartItemId } = params;
    let sql = 'SELECT * FROM cart_items_stage WHERE product_id = ? AND is_deleted = 0';
    const queryParams: (number | string | null)[] = [productId];

    if (userId) {
      sql += ' AND user_id = ?';
      queryParams.push(userId);
    } else if (sessionId) {
      sql += ' AND session_id = ?';
      queryParams.push(sessionId);
    }

    if (variantId) {
      sql += ' AND variant_id = ?';
      queryParams.push(variantId);
    } else {
      sql += ' AND variant_id IS NULL';
    }

    if (parentCartItemId) {
      sql += ' AND parent_cart_item_id = ?';
      queryParams.push(parentCartItemId);
    } else {
      sql += ' AND parent_cart_item_id IS NULL';
    }
    
    sql += ' LIMIT 1';

    const [rows] = await db.query<RowDataPacket[]>(sql, queryParams);
    return rows[0] || null;
  },
  
  async createItem(itemData: any): Promise<number> {
    const [result] = await db.query<ResultSetHeader>('INSERT INTO cart_items_stage SET ?', [itemData]);
    return result.insertId;
  },

  async updateItemQuantity(cartItemId: number, newQuantity: number): Promise<boolean> {
    const [result] = await db.query<ResultSetHeader>('UPDATE cart_items_stage SET quantity = ? WHERE id = ?', [newQuantity, cartItemId]);
    return result.affectedRows > 0;
  },

  async deleteItem(cartItemId: number): Promise<boolean> {
      const sql = 'UPDATE cart_items_stage SET is_deleted = 1, deleted_at = NOW() WHERE id = ?';
      const [result] = await db.query<ResultSetHeader>(sql, [cartItemId]);
      return result.affectedRows > 0;
  },
  
  async clearCart({ userId, sessionId }: GetContentsParams): Promise<boolean> {
    const whereClause = userId ? 'user_id = ?' : 'session_id = ?';
    const whereParam = userId || sessionId;
    if (!whereParam) return false;

    const sql = `UPDATE cart_items_stage SET is_deleted = 1, deleted_at = NOW() WHERE ${whereClause}`;
    const [result] = await db.query<ResultSetHeader>(sql, [whereParam]);
    return result.affectedRows > 0;
  },

  async revalidateCoupons({ userId, sessionId }: GetContentsParams): Promise<void> {
    if (!sessionId && !userId) return;
    const sql = 'CALL sp_Cart_RevalidateCoupons(?, ?, @p_out_removed, @p_out_updated, @p_out_message)';
    await db.query(sql, [sessionId, userId]);
  },

  async assignToUser(sessionId: string, userId: number): Promise<number> {
    const sql = 'UPDATE cart_items_stage SET user_id = ?, session_id = NULL WHERE session_id = ?';
    const [result] = await db.query<ResultSetHeader>(sql, [userId, sessionId]);
    return result.affectedRows;
  }
};
