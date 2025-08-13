
import { NextRequest } from 'next/server';
import { couponService } from '@/lib/services/coupon.service';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { getDecodedToken } from '@/lib/utils/auth';
import { z } from 'zod';

const couponValidationSchema = z.object({
  code: z.string().min(1, 'El código es requerido.'),
});

// POST /api/coupons/validate
export async function POST(req: NextRequest) {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || !decodedToken.dbId) {
        return errorHandler(new Error('No autorizado'), 401);
    }
    
    try {
        const body = await req.json();
        const validation = couponValidationSchema.safeParse(body);
        if (!validation.success) {
            return errorHandler(validation.error);
        }

        const { code } = validation.data;
        const coupon = await couponService.validateCoupon(code, decodedToken.dbId);

        if (!coupon) {
            return errorHandler(new Error('El código del cupón no es válido o ha expirado.'), 404);
        }
        
        // Optionally, you could add more checks here, like if the coupon is single-use and already used by this user.
        
        return successResponse({ message: 'Cupón válido', coupon });

    } catch (error) {
        return errorHandler(error);
    }
}
