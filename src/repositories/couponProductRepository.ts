// src/repositories/couponProductRepository.ts
import type { PoolConnection } from 'mysql2/promise';

export const couponProductRepository = {
  /**
   * Sincroniza los productos asociados a un cupón.
   */
  async sync(connection: PoolConnection, couponId: number, productIds: number[]): Promise<void> {
    await connection.query('DELETE FROM cupon_product WHERE coupon_id = ?', [couponId]);

    if (productIds.length === 0) {
      return;
    }

    const values = productIds.map(productId => [couponId, productId]);
    await connection.query('INSERT INTO cupon_product (coupon_id, product_id) VALUES ?', [values]);
  },
};
