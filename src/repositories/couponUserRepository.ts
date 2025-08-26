// src/repositories/couponUserRepository.ts
import type { PoolConnection } from 'mysql2/promise';

export const couponUserRepository = {
  /**
   * Sincroniza los usuarios asociados a un cupón.
   * Elimina los que ya no están y añade los nuevos.
   * @param connection La conexión a la base de datos.
   * @param couponId El ID del cupón.
   * @param userIds Un array de IDs de usuario a asociar. Si está vacío, se eliminarán todas las asociaciones.
   */
  async sync(connection: PoolConnection, couponId: number, userIds: number[]): Promise<void> {
    // Elimina todas las asociaciones existentes para este cupón.
    await connection.query('DELETE FROM cupon_user WHERE coupon_id = ?', [couponId]);

    // Si no hay nuevos IDs de usuario, no hacemos nada más.
    if (userIds.length === 0) {
      return;
    }

    // Inserta las nuevas asociaciones.
    const values = userIds.map(userId => [couponId, userId]);
    await connection.query('INSERT INTO cupon_user (coupon_id, user_id) VALUES ?', [values]);
  },
};
