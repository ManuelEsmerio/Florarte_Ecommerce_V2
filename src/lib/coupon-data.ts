

import type { Coupon } from './definitions';

export enum CouponScope {
  GLOBAL = 'global',
  SPECIFIC = 'specific_user',
}

export enum DiscountType {
  PERCENTAGE = 'percentage',
  FIXED = 'fixed',
}

export type CouponStatus = 'vigente' | 'vencido' | 'utilizado';

// This static data is now deprecated. It will be fetched from the database.
export const allCoupons: Coupon[] = [];

    
