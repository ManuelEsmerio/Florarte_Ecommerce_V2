
import { NextRequest } from 'next/server';
import { getDecodedToken, isAdmin } from '@/lib/utils/auth';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { shippingService } from '@/lib/services/shipping.service';

type RouteParams = {
    params: {
        id: string;
    }
}

// PUT /api/shipping/admin/[id]
export async function PUT(req: NextRequest, { params }: RouteParams) {
  if (!await isAdmin(req)) {
    return errorHandler(new Error('No autorizado'), 401);
  }
  try {
    const body = await req.json();
    const updatedZone = await shippingService.updateZone(Number(params.id), body);
    return successResponse(updatedZone);
  } catch (error) {
    return errorHandler(error);
  }
}


// DELETE /api/shipping/admin/[id]
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  if (!await isAdmin(req)) {
    return errorHandler(new Error('No autorizado'), 401);
  }
  try {
    await shippingService.deleteZone(Number(params.id));
    return new Response(null, { status: 204 });
  } catch (error) {
    return errorHandler(error);
  }
}
