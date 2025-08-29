

import type { Coupon, CouponScope, DiscountType, CouponStatus } from './definitions';

// This static data is now deprecated. It will be fetched from the database.
export const allCoupons: Coupon[] = [];

export type { Coupon, CouponScope, DiscountType, CouponStatus };
