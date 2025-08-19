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
    const wishlistData = await wishlistService.getWishlist(session.dbId);
    
    // 3. Devolvemos la respuesta exitosa.
    return successResponse(wishlistData);

  } catch (error) {
    console.error('[API_WISHLIST_GET_ERROR]', error);
    return errorHandler(error);
  }
}

/**
 * POST /api/wishlist
 * Añade un producto a la lista de deseos del usuario autenticado.
 */
export async function POST(req: NextRequest) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session) {
      return errorHandler(new Error('No autorizado.'), 401);
    }

    const body = await req.json();
    const productId = body.productId as number;

    if (!productId) {
      return errorHandler(new Error('Falta el ID del producto.'), 400);
    }

    // Llamamos al servicio para añadir el producto.
    await wishlistService.addProductToWishlist(session.dbId, productId);
    
    return successResponse({ message: 'Producto añadido a la wishlist.' }, 201); // 201 Created

  } catch (error) {
    console.error('[API_WISHLIST_POST_ERROR]', error);
    return errorHandler(error);
  }
}

/**
 * DELETE /api/wishlist
 * Elimina un producto de la lista de deseos del usuario autenticado.
 */
export async function DELETE(req: NextRequest) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session) {
      return errorHandler(new Error('No autorizado.'), 401);
    }

    const body = await req.json();
    const productId = body.productId as number;

    if (!productId) {
      return errorHandler(new Error('Falta el ID del producto.'), 400);
    }

    // Llamamos al servicio para eliminar el producto.
    await wishlistService.removeProductFromWishlist(session.dbId, productId);
    
    return successResponse({ message: 'Producto eliminado de la wishlist.' });

  } catch (error) {
    console.error('[API_WISHLIST_DELETE_ERROR]', error);
    return errorHandler(error);
  }
}
