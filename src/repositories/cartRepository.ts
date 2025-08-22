// src/repositories/cartRepository.ts
import db from '@/lib/db';
import type { DbCartItem } from '@/lib/definitions';
import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

type AddItemParams = {
  sessionId: string;
  productId: number;
  variantId: number | null;
  quantity: number;
  unitPrice: number;
  customPhotoUrl: string | null;
};

export const cartRepository = {
  async findBySessionId(sessionId: string): Promise<DbCartItem[]> {
    const sql = `
      SELECT 
        ci.id,
        ci.session_id,
        ci.product_id,
        ci.variant_id,
        ci.quantity,
        ci.unit_price,
        ci.custom_photo_url,
        p.name as product_name,
        p.slug as product_slug,
        p.code as product_code,
        (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) as product_image,
        pv.name as variant_name,
        pv.price as variant_price,
        pv.sale_price as variant_sale_price
      FROM cart_items_stage ci
      JOIN products p ON ci.product_id = p.id
      LEFT JOIN product_variants pv ON ci.variant_id = pv.id
      WHERE ci.session_id = ?;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [sessionId]);
    return rows as DbCartItem[];
  },

  async addItem(params: AddItemParams): Promise<number> {
    const { sessionId, productId, variantId, quantity, unitPrice, customPhotoUrl } = params;
    const sql = `
      INSERT INTO cart_items_stage (session_id, product_id, variant_id, quantity, unit_price, custom_photo_url)
      VALUES (?, ?, ?, ?, ?, ?);
    `;
    const [result] = await db.query<ResultSetHeader>(sql, [sessionId, productId, variantId, quantity, unitPrice, customPhotoUrl]);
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

  async clearCart(sessionId: string): Promise<boolean> {
    const sql = `DELETE FROM cart_items_stage WHERE session_id = ?;`;
    const [result] = await db.query<ResultSetHeader>(sql, [sessionId]);
    return result.affectedRows > 0;
  },
};
