// src/repositories/cartRepository.ts
import db from '@/lib/db';
import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

type UpsertParams = {
    p_user_id: number | null;
    p_session_id: string | null;
    p_product_id: number;
    p_variant_id: number | null;
    p_quantity: number;
    p_unit_price: number;
    p_is_complement: number;
    p_parent_cart_item_id: number | null;
    p_custom_photo_url: string | null;
    p_delivery_date: string | null;
    p_delivery_time_slot: string | null;
};

type UpsertResult = {
    item_id: number | null;
    cart_rows: number;
    subtotal: number;
    total: number;
    result: number;
    message: string;
};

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

  /**
   * Obtiene los artículos de un carrito de invitado por su session_id.
   */
  async findItemsBySessionId(sessionId: string): Promise<any[]> {
    const sql = `
      SELECT product_id, variant_id, quantity, custom_photo_url, delivery_date
      FROM cart_items_stage
      WHERE session_id = ? AND is_deleted = 0;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [sessionId]);
    return rows;
  },

  /**
   * Llama al SP para añadir/actualizar un PRODUCTO en el carrito.
   */
  async upsertItem(params: UpsertParams): Promise<UpsertResult> {
    const { p_user_id, p_session_id, p_product_id, p_variant_id, p_is_complement, p_parent_cart_item_id, p_quantity, p_unit_price, p_custom_photo_url, p_delivery_date, p_delivery_time_slot } = params;
    
    const sql = 'CALL sp_Cart_UpsertItem(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, @o_item_id, @o_cart_rows, @o_subtotal, @o_total, @o_result, @o_message)';
    
    const queryParams = [
        p_user_id,
        p_session_id,
        p_product_id,
        p_variant_id,
        null, // p_custom_photo_id es ahora NULL
        p_is_complement,
        p_parent_cart_item_id,
        p_quantity,
        p_unit_price,
        p_custom_photo_url,
        p_delivery_date,
        p_delivery_time_slot,
    ];
    
    await db.query(sql, queryParams);
    
    const [[result]] = await db.query<RowDataPacket[]>('SELECT @o_item_id as item_id, @o_cart_rows as cart_rows, @o_subtotal as subtotal, @o_total as total, @o_result as result, @o_message as message');
    
    return {
        item_id: result.item_id,
        cart_rows: Number(result.cart_rows || 0),
        subtotal: Number(result.subtotal || 0),
        total: Number(result.total || 0),
        result: Number(result.result),
        message: result.message,
    };
  },

  /**
   * Realiza un borrado lógico de un artículo del carrito.
   */
  async deleteItem(cartItemId: number): Promise<boolean> {
      const sql = 'UPDATE cart_items_stage SET is_deleted = 1, deleted_at = NOW() WHERE id = ?';
      const [result] = await db.query<ResultSetHeader>(sql, [cartItemId]);
      return result.affectedRows > 0;
  },
  
  /**
   * Realiza un borrado lógico de todos los artículos del carrito para un usuario o sesión.
   */
  async clearCart({ userId, sessionId }: GetContentsParams): Promise<boolean> {
    const whereClause = userId ? 'user_id = ?' : 'session_id = ?';
    const whereParam = userId || sessionId;
    if (!whereParam) return false;

    const sql = `UPDATE cart_items_stage SET is_deleted = 1, deleted_at = NOW() WHERE ${whereClause}`;
    const [result] = await db.query<ResultSetHeader>(sql, [whereParam]);
    return result.affectedRows > 0;
  },

  /**
   * Llama al SP para revalidar los cupones aplicados a un carrito.
   */
  async revalidateCoupons({ userId, sessionId }: GetContentsParams): Promise<void> {
    if (!sessionId && !userId) return;
    const sql = 'CALL sp_Cart_RevalidateCoupons(?, ?, @p_out_removed, @p_out_updated, @p_out_message)';
    await db.query(sql, [sessionId, userId]);
    // Podemos ignorar los resultados de OUT por ahora, la revalidación es suficiente.
  },

  /**
   * Asocia un carrito de invitado a un user_id y limpia el session_id.
   */
  async assignToUser(sessionId: string, userId: number): Promise<number> {
    const sql = 'UPDATE cart_items_stage SET user_id = ?, session_id = NULL WHERE session_id = ?';
    const [result] = await db.query<ResultSetHeader>(sql, [userId, sessionId]);
    return result.affectedRows;
  }
};
