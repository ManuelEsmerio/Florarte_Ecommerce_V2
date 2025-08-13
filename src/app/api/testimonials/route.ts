
import { NextRequest } from 'next/server';
import { getDecodedToken, isAuthenticated } from '@/lib/utils/auth';
import { testimonialService } from '@/lib/services/testimonial.service';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { z } from 'zod';

// GET /api/testimonials - Get all approved testimonials (public)
export async function GET(req: NextRequest) {
  try {
    const testimonials = await testimonialService.getAllPublic();
    return successResponse(testimonials);
  } catch (error) {
    return errorHandler(error);
  }
}

const createTestimonialSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().min(10, "El comentario es muy corto.").max(500, "El comentario es muy largo."),
  orderId: z.number().optional(),
});

// POST /api/testimonials - Create a new testimonial (authenticated users)
export async function POST(req: NextRequest) {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || !decodedToken.dbId) {
        return errorHandler(new Error('Debes iniciar sesión para dejar una reseña.'), 401);
    }
  
    try {
        const body = await req.json();
        const validation = createTestimonialSchema.safeParse(body);
        if (!validation.success) {
            return errorHandler(validation.error);
        }

        const { rating, comment, orderId } = validation.data;
        const testimonialData = {
            userId: decodedToken.dbId,
            orderId,
            rating,
            comment,
        };

        const newTestimonial = await testimonialService.create(testimonialData);
        return successResponse(newTestimonial, 201);
    } catch (error) {
        return errorHandler(error);
    }
}
