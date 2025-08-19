import db from '@/lib/db';
import type { DbProduct } from '@/lib/definitions'; // Usamos DbProduct para el resultado del JOIN
import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export const wishlistRepository = {

  async findByFirebaseUid(firebaseUid: string): Promise<DbProduct[]> {
    const sql = `
      SELECT p.*
      FROM wishlist w
      JOIN products p ON w.product_id = p.id
      JOIN users u ON w.user_id = u.id
      WHERE u.firebase_uid = ?
      ORDER BY w.added_at DESC;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [firebaseUid]);
    return rows as DbProduct[];
  },
  /**
   * Obtiene todos los productos en la wishlist de un usuario.
   * @param userId - El ID del usuario.
   */
  async findByUserId(userId: number): Promise<DbProduct[]> {
    const sql = `
      SELECT p.*
      FROM wishlist w
      JOIN products p ON w.product_id = p.id
      WHERE w.user_id = ?
      ORDER BY w.added_at DESC;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [userId]);
    return rows as DbProduct[];
  },

  /**
   * Añade un producto a la wishlist de un usuario.
   */
  async add(userId: number, productId: number): Promise<void> {
    const sql = 'INSERT INTO wishlist (user_id, product_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE user_id = user_id;';
    await db.query<ResultSetHeader>(sql, [userId, productId]);
  },

  /**
   * Elimina un producto de la wishlist de un usuario.
   */
  async remove(userId: number, productId: number): Promise<void> {
    const sql = 'DELETE FROM wishlist WHERE user_id = ? AND product_id = ?';
    await db.query<ResultSetHeader>(sql, [userId, productId]);
  }
};
