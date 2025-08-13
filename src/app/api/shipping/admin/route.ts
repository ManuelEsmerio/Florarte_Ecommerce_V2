
import { NextRequest } from 'next/server';
import { getDecodedToken, isAdmin } from '@/lib/utils/auth';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { shippingService } from '@/lib/services/shipping.service';

// POST /api/shipping/admin
export async function POST(req: NextRequest) {
  if (!await isAdmin(req)) {
    return errorHandler(new Error('No autorizado'), 401);
  }
  try {
    const body = await req.json();
    const newZone = await shippingService.createZone(body);
    return successResponse(newZone, 201);
  } catch (error) {
    return errorHandler(error);
  }
}
