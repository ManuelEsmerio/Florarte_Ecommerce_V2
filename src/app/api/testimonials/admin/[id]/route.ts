
import { NextRequest } from 'next/server';
import { isAdmin } from '@/lib/utils/auth';
import { testimonialService } from '@/lib/services/testimonial.service';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { z } from 'zod';

const updateStatusSchema = z.object({
    status: z.enum(['approved', 'rejected', 'pending']),
});

type RouteParams = {
    params: {
        id: string;
    }
}

// PUT /api/testimonials/admin/[id] - Update testimonial status
export async function PUT(req: NextRequest, { params }: RouteParams) {
    if (!await isAdmin(req)) {
        return errorHandler(new Error('No autorizado'), 403);
    }

    try {
        const testimonialId = Number(params.id);
        const body = await req.json();
        const validation = updateStatusSchema.safeParse(body);

        if (!validation.success) {
            return errorHandler(validation.error);
        }

        const { status } = validation.data;
        const success = await testimonialService.updateStatus(testimonialId, status);
        if (!success) {
            return errorHandler(new Error('Testimonio no encontrado.'), 404);
        }
        return successResponse({ message: 'Estado del testimonio actualizado.' });
    } catch (error) {
        return errorHandler(error);
    }
}

// DELETE /api/testimonials/admin/[id] - Delete a testimonial
export async function DELETE(req: NextRequest, { params }: RouteParams) {
    if (!await isAdmin(req)) {
        return errorHandler(new Error('No autorizado'), 403);
    }
    
    try {
        const testimonialId = Number(params.id);
        const success = await testimonialService.delete(testimonialId);
        if (!success) {
            return errorHandler(new Error('Testimonio no encontrado.'), 404);
        }
        return new Response(null, { status: 204 });
    } catch (error) {
        return errorHandler(error);
    }
}
