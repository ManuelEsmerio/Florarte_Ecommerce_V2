
import { NextRequest } from 'next/server';
import { couponService } from '@/lib/services/coupon.service';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { getDecodedToken, isAdmin } from '@/lib/utils/auth';
import { z } from 'zod';

// GET /api/coupons/admin
export async function GET(req: NextRequest) {
    if (!await isAdmin(req)) {
        return errorHandler(new Error('No autorizado'), 401);
    }
    try {
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get('page') || '1', 10);
        const limit = parseInt(searchParams.get('limit') || '10', 10);
        const sortBy = searchParams.get('sortBy') || 'id';
        const sortOrder = (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc';
        const search = searchParams.get('search') || undefined;
        const status = searchParams.getAll('status');

        const { coupons, total } = await couponService.getAll({
            page,
            limit,
            sortBy,
            sortOrder,
            search,
            status,
        });

        // The status is now calculated by the service, so we don't need to do it here.
        return successResponse({ coupons, total });

    } catch (error) {
        return errorHandler(error);
    }
}

// POST /api/coupons/admin
export async function POST(req: NextRequest) {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || decodedToken.role !== 'admin') {
        return errorHandler(new Error('No autorizado'), 401);
    }
    try {
        const body = await req.json();
        const newCoupon = await couponService.create(body, decodedToken.dbId as number);
        return successResponse(newCoupon, 201);
    } catch (error) {
        return errorHandler(error);
    }
}

const bulkDeleteSchema = z.object({
  ids: z.array(z.number()).min(1, 'Se requiere al menos un ID de cupón.'),
});

// DELETE /api/coupons/admin (for bulk delete)
export async function DELETE(req: NextRequest) {
  const decodedToken = await getDecodedToken(req);
  if (!decodedToken || decodedToken.role !== 'admin' || !decodedToken.dbId) {
    return errorHandler(new Error('No autorizado'), 401);
  }

  try {
    const body = await req.json();
    const validation = bulkDeleteSchema.safeParse(body);
    if (!validation.success) {
      return errorHandler(validation.error);
    }
    const { ids } = validation.data;
    const deletedCount = await couponService.bulkDelete(ids, decodedToken.dbId);

    if (deletedCount === 0) {
        return errorHandler(new Error('No se eliminó ningún cupón. Es posible que ya estuvieran eliminados o los IDs no existan.'), 400);
    }

    return successResponse({ deletedCount });
  } catch (error) {
    return errorHandler(error);
  }
}
