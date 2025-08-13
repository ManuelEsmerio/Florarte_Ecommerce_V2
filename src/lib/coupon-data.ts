
export enum CouponScope {
  GLOBAL = 'global',
  SPECIFIC = 'specific',
}

export enum DiscountType {
  PERCENTAGE = 'percentage',
  FIXED = 'fixed',
}

export type CouponStatus = 'vigente' | 'vencido' | 'utilizado';

export type Coupon = {
  id: number;
  code: string;
  description: string;
  discount_type: DiscountType;
  discount_value: number;
  valid_from: string; // From DB
  valid_until: string; // From DB
  status: CouponStatus;
  scope: CouponScope;
  max_uses: number | null;
  uses_count: number;
  user_id?: number | null; // For specific coupons
  customerName?: string | null; // For display
};

// This static data is now deprecated. It will be fetched from the database.
export const allCoupons: Coupon[] = [];

    