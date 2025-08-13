
import { NextRequest } from 'next/server';
import { getDecodedToken } from '@/lib/utils/auth';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { stockNotificationService } from '@/lib/services/stock-notification.service';
import { z } from 'zod';

const notificationSchema = z.object({
  productId: z.number(),
});

// POST /api/products/notify-stock
export async function POST(req: NextRequest) {
  const decodedToken = getDecodedToken(req);
  if (!decodedToken) {
    return errorHandler(new Error('Debes iniciar sesión para registrarte a las notificaciones.'), 401);
  }

  try {
    const body = await req.json();
    const validation = notificationSchema.safeParse(body);

    if (!validation.success) {
      return errorHandler(validation.error);
    }

    const { productId } = validation.data;
    await stockNotificationService.addNotification(decodedToken.userId, productId);

    return successResponse({ message: '¡Te notificaremos cuando el producto vuelva a estar disponible!' });
  } catch (error) {
    return errorHandler(error);
  }
}
