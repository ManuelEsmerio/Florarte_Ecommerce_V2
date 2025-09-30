// src/repositories/loyaltyRepository.ts
import type { PoolConnection, ResultSetHeader } from 'mysql2/promise';

export const loyaltyRepository = {
  /**
   * Llama al SP para canjear puntos de un usuario y registrar la transacción.
   * @param connection - La conexión a la base de datos (para transacciones).
   * @param userId - El ID del usuario que canjea los puntos.
   * @param pointsToRedeem - La cantidad de puntos a descontar.
   * @param notes - Una descripción de la transacción.
   * @returns `true` si la operación fue exitosa.
   */
  async redeemPoints(connection: PoolConnection, userId: number, pointsToRedeem: number, notes: string): Promise<boolean> {
    const sql = 'CALL sp_Loyalty_RedeemPoints(?, ?, ?, @o_result, @o_message)';
    await connection.query(sql, [userId, pointsToRedeem, notes]);
    const [[result]] = await connection.query('SELECT @o_result as result, @o_message as message');
    
    if ((result as any).result <= 0) {
      throw new Error((result as any).message || 'Error desconocido al canjear puntos.');
    }
    return true;
  },
};
