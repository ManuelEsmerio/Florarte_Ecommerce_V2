
import { NextRequest } from 'next/server';
import { couponService } from '@/lib/services/coupon.service';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { getDecodedToken, isAdmin } from '@/lib/utils/auth';

type RouteParams = {
    params: {
        id: string
    }
}

// GET /api/coupons/admin/[id]
export async function GET(req: NextRequest, { params }: RouteParams) {
    if (!await isAdmin(req)) {
        return errorHandler(new Error('No autorizado'), 401);
    }
    try {
        const coupon = await couponService.getById(Number(params.id));
        if (!coupon) {
            return errorHandler(new Error('Cupón no encontrado'), 404);
        }
        return successResponse(coupon);
    } catch (error) {
        return errorHandler(error);
    }
}

// PUT /api/coupons/admin/[id]
export async function PUT(req: NextRequest, { params }: RouteParams) {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || decodedToken.role !== 'admin' || !decodedToken.dbId) {
        return errorHandler(new Error('No autorizado'), 401);
    }
    try {
        const body = await req.json();
        const updatedCoupon = await couponService.update(Number(params.id), body, decodedToken.dbId);
        if (!updatedCoupon) {
            return errorHandler(new Error('Cupón no encontrado'), 404);
        }
        return successResponse(updatedCoupon);
    } catch (error) {
        return errorHandler(error);
    }
}

// DELETE /api/coupons/admin/[id]
export async function DELETE(req: NextRequest, { params }: RouteParams) {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || decodedToken.role !== 'admin' || !decodedToken.dbId) {
        return errorHandler(new Error('No autorizado'), 401);
    }
    try {
        const success = await couponService.delete(Number(params.id), decodedToken.dbId);
        if (!success) {
            return errorHandler(new Error('Cupón no encontrado'), 404);
        }
        return new Response(null, { status: 204 });
    } catch (error) {
        return errorHandler(error);
    }
}
