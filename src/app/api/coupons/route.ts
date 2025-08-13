
import { NextRequest } from 'next/server';
import { couponService } from '@/lib/services/coupon.service';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { getDecodedToken } from '@/lib/utils/auth';

// GET /api/coupons - For authenticated customers
export async function GET(req: NextRequest) {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || !decodedToken.dbId) {
        return errorHandler(new Error('No autorizado'), 401);
    }
    
    try {
        const coupons = await couponService.getAvailableCoupons(decodedToken.dbId);
        return successResponse(coupons);
    } catch (error) {
        return errorHandler(error);
    }
}
