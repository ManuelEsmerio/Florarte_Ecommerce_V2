
import type { Coupon } from '../definitions';
import type { CouponStatus } from '../coupon-data';

export const getCouponStatus = (coupon: { max_uses: number | null; uses_count: number; valid_until: string | Date }): CouponStatus => {
    const now = new Date();
     // Un cupón está 'utilizado' si tiene un límite máximo de usos y el contador de usos ha alcanzado o superado ese límite.
     if (coupon.max_uses !== null && coupon.uses_count > 0 && coupon.uses_count >= coupon.max_uses) {
        return 'utilizado';
    }
    // Un cupón está 'vencido' si la fecha actual es posterior a su fecha de vencimiento.
    if (now > new Date(coupon.valid_until)) {
        return 'vencido';
    }
    // Si no está utilizado ni vencido, está 'vigente'.
    return 'vigente';
};
