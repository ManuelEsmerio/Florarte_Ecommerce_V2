
// src/repositories/cartRepository.ts
import db from '@/lib/db';
import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

type UpsertParams = {
    sessionId: string | null;
    userId: number | null;
    mode: 'add' | 'set';
    productId: number;
    variantId: number | null;
    quantity: number;
    customPhotoId: number | null;
    customPhotoUrl: string | null;
    deliveryDate?: string | null;
    deliveryTimeSlot?: string | null;
}

type UpsertComplementParams = Omit<UpsertParams, 'mode' | 'deliveryDate' | 'deliveryTimeSlot' | 'quantity'> & {
    parentCartItemId: number;
    quantity: number; // For complements, quantity is part of the call
}

type UpsertResult = {
    itemId: number | null;
    totalItems: number;
    subtotal: number;
    resultCode: number;
    message: string;
}

type GetContentsParams = {
    sessionId: string | null;
    userId: number | null;
}

export const cartRepository = {
  /**
   * Obtiene el contenido detallado y los totales del carrito.
   */
  async getContents({ userId, sessionId }: GetContentsParams): Promise<{ items: any[], totals: { totalItems: number, subtotal: number } }> {
    const whereClause = userId ? 'ci.user_id = ?' : 'ci.session_id = ?';
    const whereParam = userId || sessionId;

    if (!whereParam) {
        return { items: [], totals: { totalItems: 0, subtotal: 0 } };
    }

    const itemsSql = `
      SELECT 
          ci.id, ci.product_id, ci.variant_id, ci.quantity, ci.unit_price, ci.custom_photo_url,
          ci.delivery_date, ci.delivery_time_slot,
          p.name AS product_name, p.slug as product_slug, p.code as product_code,
          img.image_url AS product_image,
          v.name AS variant_name, v.code as variant_code,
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

    const [items] = await db.query<RowDataPacket[]>(itemsSql, [whereParam]);
    const [[totals]] = await db.query<RowDataPacket[]>(totalsSql, [whereParam]);
    
    return {
        items: items as any[],
        totals: {
            totalItems: Number(totals.totalItems),
            subtotal: Number(totals.subtotal),
        }
    };
  },

  /**
   * Obtiene los artículos de un carrito de invitado por su session_id.
   */
  async findItemsBySessionId(sessionId: string): Promise<any[]> {
    const sql = `
      SELECT product_id, variant_id, quantity, custom_photo_id, custom_photo_url, delivery_date, delivery_time_slot
      FROM cart_items_stage
      WHERE session_id = ? AND is_deleted = 0;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [sessionId]);
    return rows;
  },

  /**
   * Llama al SP para añadir/actualizar un PRODUCTO NORMAL en el carrito.
   */
  async upsertItem(params: UpsertParams): Promise<UpsertResult> {
    const { sessionId, userId, mode, productId, variantId, quantity, customPhotoId, customPhotoUrl, deliveryDate, deliveryTimeSlot } = params;
    const sql = 'CALL sp_Cart_UpsertItem(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, @out_item_id, @out_items, @out_subtotal, @out_result, @out_message)';
    
    await db.query(sql, [
        sessionId,
        userId,
        mode,
        productId,
        variantId,
        quantity,
        customPhotoId,
        customPhotoUrl,
        deliveryDate || null,
        deliveryTimeSlot || null
    ]);
    
    const [[result]] = await db.query<RowDataPacket[]>('SELECT @out_item_id as itemId, @out_items as totalItems, @out_subtotal as subtotal, @out_result as resultCode, @out_message as message');

    return {
        itemId: result.itemId,
        totalItems: Number(result.totalItems || 0),
        subtotal: Number(result.subtotal || 0),
        resultCode: Number(result.resultCode),
        message: result.message
    };
  },
  
  /**
   * Llama al SP para añadir/actualizar un COMPLEMENTO en el carrito.
   */
  async upsertComplement(params: UpsertComplementParams): Promise<UpsertResult> {
    const { sessionId, userId, parentCartItemId, productId, variantId, quantity, customPhotoUrl, customPhotoId } = params;
    const sql = 'CALL sp_Cart_Complement_Upsert(?, ?, ?, ?, ?, ?, ?, ?)';
    
    await db.query(sql, [
      sessionId,
      userId,
      parentCartItemId,
      productId,
      variantId,
      quantity,
      customPhotoUrl,
      customPhotoId,
    ]);

    const [[result]] = await db.query<RowDataPacket[]>('SELECT @out_item_id as itemId, @out_items as totalItems, @out_subtotal as subtotal, @out_result as resultCode, @out_message as message');

    return {
        itemId: result.itemId,
        totalItems: Number(result.totalItems || 0),
        subtotal: Number(result.subtotal || 0),
        resultCode: Number(result.resultCode),
        message: result.message
    };
  },

  /**
   * Elimina (soft delete) todos los artículos de un carrito de invitado.
   */
  async deleteBySessionId(sessionId: string): Promise<number> {
    const sql = 'UPDATE cart_items_stage SET is_deleted = 1, deleted_at = NOW() WHERE session_id = ?';
    const [result] = await db.query<ResultSetHeader>(sql, [sessionId]);
    return result.affectedRows;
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
