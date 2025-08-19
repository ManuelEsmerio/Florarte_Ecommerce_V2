import { NextRequest } from 'next/server';
import { wishlistService } from '@/services/wishlistService';
import { errorHandler, successResponse } from '@/utils/api-utils';
import { getDecodedToken, UserSession } from '@/utils/auth'; // Tu helper de autenticación

/**
 * GET /api/wishlist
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
    const wishlistData = await wishlistService.getWishlistByFirebaseUid(session.dbId);
    
    // 3. Devolvemos la respuesta exitosa.
    return successResponse(wishlistData);

  } catch (error) {
    console.error('[API_WISHLIST_GET_ERROR]', error);
    return errorHandler(error);
  }
}

