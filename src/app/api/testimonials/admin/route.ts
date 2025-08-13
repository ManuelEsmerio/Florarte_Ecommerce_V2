
import { NextRequest } from 'next/server';
import { isAdmin } from '@/lib/utils/auth';
import { testimonialService } from '@/lib/services/testimonial.service';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';

// GET /api/testimonials/admin - Get all testimonials for admin panel
export async function GET(req: NextRequest) {
  if (!await isAdmin(req)) {
    return errorHandler(new Error('No autorizado'), 403);
  }
  
  try {
    const testimonials = await testimonialService.getAllAdmin();
    return successResponse(testimonials);
  } catch (error) {
    return errorHandler(error);
  }
}
