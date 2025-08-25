import db from '@/lib/db';
import type { DbProduct } from '@/lib/definitions'; // Usamos DbProduct para el resultado del JOIN
import type { RowDataPacket, ResultSetHeader, PoolConnection } from 'mysql2/promise';

export const wishlistRepository = {

  async findByFirebaseUid(firebaseUid: string): Promise<DbProduct[]> {
    const sql = `
      SELECT p.*
      FROM wishlist w
      JOIN products p ON w.product_id = p.id
      JOIN users u ON w.user_id = u.id
      WHERE u.firebase_uid = ? AND p.status = 'publicado'
      ORDER BY w.created_at DESC;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [firebaseUid]);
    return rows as DbProduct[];
  },

  /**
   * Añade un producto a la wishlist de un usuario.
   */
  async add(userId: number, productId: number, connection: PoolConnection): Promise<void> {
    const sql = 'INSERT IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?);';
    await connection.query<ResultSetHeader>(sql, [userId, productId]);
  },

  /**
   * Elimina un producto de la wishlist de un usuario.
   */
  async remove(userId: number, productId: number, connection: PoolConnection): Promise<void> {
    const sql = 'DELETE FROM wishlist WHERE user_id = ? AND product_id = ?';
    await connection.query<ResultSetHeader>(sql, [userId, productId]);
  }
};
