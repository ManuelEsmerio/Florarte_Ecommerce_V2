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
};
