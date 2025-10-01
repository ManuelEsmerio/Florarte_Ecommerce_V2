// src/app/api/testimonials/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { getDecodedToken, UserSession } from '@/utils/auth';
import { z, ZodError } from 'zod';
import { testimonialService } from '@/services/testimonialService';
import { orderRepository } from '@/repositories/orderRepository';

const submitTestimonialSchema = z.object({
  orderId: z.number().int().positive(),
  rating: z.number().min(1).max(5),
  comment: z.string().min(10, 'El comentario debe tener al menos 10 caracteres.'),
});

/**
 * POST /api/testimonials
 * Endpoint protegido para que un usuario envíe un testimonio sobre un pedido.
 */
export async function POST(req: NextRequest) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) {
      return errorHandler(new Error('Acceso denegado. Se requiere autenticación.'), 401);
    }

    const body = await req.json();
    const { orderId, rating, comment } = submitTestimonialSchema.parse(body);

    // Verificación adicional: asegurarse de que el pedido pertenece al usuario.
    const order = await orderRepository.findDetailsById(orderId);
    if (!order || order.user_id !== session.dbId) {
        return errorHandler(new Error('No puedes dejar una reseña para este pedido.'), 403);
    }

    const newTestimonialId = await testimonialService.submitTestimonial(session.dbId, orderId, rating, comment);

    return successResponse({ 
      testimonialId: newTestimonialId,
      message: 'Tu testimonio ha sido enviado y está pendiente de aprobación. ¡Gracias por tus comentarios!',
    }, 201);

  } catch (error) {
    if (error instanceof ZodError) {
      return errorHandler(error, 400);
    }
    console.error('[API_TESTIMONIALS_POST_ERROR]', error);
    return errorHandler(error);
  }
}
