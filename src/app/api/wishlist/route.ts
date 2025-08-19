// src/app/api/wishlist/route.ts
import { NextRequest } from 'next/server';
import { wishlistService } from '@/services/wishlistService';
import { errorHandler, successResponse } from '@/utils/api-utils';
import { getDecodedToken, UserSession } from '@/utils/auth';

/**
 * GET /api/wishlist
 * Obtiene la lista de deseos del usuario autenticado.
 */
export async function GET(req: NextRequest) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) {
      return errorHandler(new Error('No autorizado.'), 401);
    }

    const wishlistData = await wishlistService.getWishlistByFirebaseUid(session.dbId);
    
    return successResponse(wishlistData);

  } catch (error) {
    console.error('[API_WISHLIST_GET_ERROR]', error);
    return errorHandler(error);
  }
}

/**
 * POST /api/wishlist
 * Añade un producto a la lista de deseos del usuario.
 */
export async function POST(req: NextRequest) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) {
      return errorHandler(new Error('No autorizado.'), 401);
    }
    const { productId } = await req.json();
    if (!productId) {
      return errorHandler(new Error('El ID del producto es requerido.'), 400);
    }
    
    // El dbId aquí es el firebase_uid
    await wishlistService.addProductToWishlist(session.dbId, productId);
    
    return successResponse({ message: 'Producto añadido a la wishlist.' }, 201);
  } catch (error) {
    console.error('[API_WISHLIST_POST_ERROR]', error);
    return errorHandler(error);
  }
}

/**
 * DELETE /api/wishlist
 * Elimina un producto de la lista de deseos del usuario.
 */
export async function DELETE(req: NextRequest) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) {
      return errorHandler(new Error('No autorizado.'), 401);
    }
    const { productId } = await req.json();
    if (!productId) {
      return errorHandler(new Error('El ID del producto es requerido.'), 400);
    }

    await wishlistService.removeProductFromWishlist(session.dbId, productId);
    
    return successResponse({ message: 'Producto eliminado de la wishlist.' });
  } catch (error) {
    console.error('[API_WISHLIST_DELETE_ERROR]', error);
    return errorHandler(error);
  }
}
