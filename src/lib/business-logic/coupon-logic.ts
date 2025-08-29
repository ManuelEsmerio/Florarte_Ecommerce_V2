
import type { Coupon } from '../definitions';
import type { CouponStatus } from '../definitions';

export const getCouponStatus = (coupon: { max_uses: number | null; uses_count: number; valid_until: string | Date | null }): CouponStatus => {
    const now = new Date();
    
    if (coupon.max_uses !== null && coupon.uses_count >= coupon.max_uses) {
        return 'utilizado';
    }
    
    if (coupon.valid_until && now > new Date(coupon.valid_until)) {
        return 'vencido';
    }

    return 'vigente';
};
