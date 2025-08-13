
import { NextRequest } from 'next/server';
import { getDecodedToken } from '@/lib/utils/auth';
import { testimonialService } from '@/lib/services/testimonial.service';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { z } from 'zod';

const updateTestimonialSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().min(10, "El comentario es muy corto.").max(500, "El comentario es muy largo."),
});

type RouteParams = {
    params: {
        id: string;
    }
}

// PUT /api/testimonials/[id] - Update an existing testimonial (by user)
export async function PUT(req: NextRequest, { params }: RouteParams) {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || !decodedToken.dbId) {
        return errorHandler(new Error('Debes iniciar sesión para editar tu reseña.'), 401);
    }
  
    try {
        const testimonialId = Number(params.id);
        const body = await req.json();
        const validation = updateTestimonialSchema.safeParse(body);
        if (!validation.success) {
            return errorHandler(validation.error);
        }

        const { rating, comment } = validation.data;
        const testimonialData = { rating, comment };

        const updatedTestimonial = await testimonialService.update(testimonialId, testimonialData, decodedToken.dbId);
        return successResponse(updatedTestimonial, 200);
    } catch (error) {
        return errorHandler(error);
    }
}
