import { NextRequest } from 'next/server';
import { errorHandler, successResponse } from '@/utils/api-utils';
import { getDecodedToken, UserSession } from '@/utils/auth'; // Tu helper de autenticación
import { shippingZoneService } from '@/services/shippingZoneService';

/**
 * GET /api/shipping
 * Obtiene la lista de deseos del usuario autenticado.
 */
export async function GET(req: NextRequest) {
  try {
    // 1. Verificamos la sesión del usuario.
    const session: UserSession | null = await getDecodedToken(req);
    if (!session) {
      return errorHandler(new Error('No autorizado.'), 401);
    }

    // 2. Llamamos al servicio para obtener los datos.
    const shippingData = await shippingZoneService.getAllShippingZones();
    
    // 3. Devolvemos la respuesta exitosa.
    return successResponse(shippingData);

  } catch (error) {
    console.error('[API_WISHLIST_GET_ERROR]', error);
    return errorHandler(error);
  }
}
