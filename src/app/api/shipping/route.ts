
import { NextRequest } from 'next/server';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { isAuthenticated } from '@/lib/utils/auth';
import { shippingService } from '@/lib/services/shipping.service';

/**
 * Endpoint to fetch all available shipping zones.
 * Requires authentication.
 */
export async function GET(req: NextRequest) {
  // Protect the route to ensure only authenticated users can see shipping zones
  if (!await isAuthenticated(req)) {
    return errorHandler(new Error('No autorizado'), 401);
  }

  try {
    const zones = await shippingService.getAllZones();
    return successResponse(zones);
  } catch (error) {
    return errorHandler(error);
  }
}
