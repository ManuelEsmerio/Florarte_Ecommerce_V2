// src/repositories/couponCategoryRepository.ts
import type { PoolConnection } from 'mysql2/promise';

export const couponCategoryRepository = {
  /**
   * Sincroniza las categorías asociadas a un cupón.
   */
  async sync(connection: PoolConnection, couponId: number, categoryIds: number[]): Promise<void> {
    await connection.query('DELETE FROM coupon_categories WHERE coupon_id = ?', [couponId]);

    if (categoryIds.length === 0) {
      return;
    }

    const values = categoryIds.map(categoryId => [couponId, categoryId]);
    await connection.query('INSERT INTO coupon_categories (coupon_id, category_id) VALUES ?', [values]);
  },
};
