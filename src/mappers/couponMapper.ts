// src/mappers/couponMapper.ts
import type { Coupon, DbCoupon, User } from '@/lib/definitions';
import { getCouponStatus } from '@/lib/business-logic/coupon-logic';

/**
 * Mapea una fila de la base de datos a un objeto Coupon limpio.
 * @param row El objeto DbCoupon de la base de datos.
 * @param customer (Opcional) El objeto User del cliente asociado.
 * @returns Un objeto Coupon.
 */
export function mapDbCouponToCoupon(row: DbCoupon, customer?: User | null): Coupon {
  return {
    id: row.id,
    code: row.code,
    description: row.description,
    discount_type: row.discount_type,
    discount_value: row.discount_value,
    valid_from: new Date(row.valid_from).toISOString(),
    valid_until: new Date(row.valid_until).toISOString(),
    status: getCouponStatus(row),
    scope: row.scope,
    max_uses: row.max_uses,
    uses_count: row.uses_count,
    user_id: row.user_id,
    customerName: customer ? customer.name : null,
  };
}
