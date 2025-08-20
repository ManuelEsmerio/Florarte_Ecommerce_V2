
// src/app/api/admin/products/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { getDecodedToken, UserSession } from '@/utils/auth';
import { userService } from '@/services/userService';
import { productService } from '@/services/productService';

/**
 * GET /api/admin/products
 * Endpoint protegido para administradores.
 * Obtiene la lista completa de todos los productos con sus relaciones.
 */
export async function GET(req: NextRequest) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) {
      return errorHandler(new Error('Acceso denegado. Se requiere autenticación.'), 401);
    }
    
    // Verificar que el usuario sea administrador
    const user = await userService.getUserById(session.dbId);
    if (user?.role !== 'admin') {
      return errorHandler(new Error('Acceso prohibido. No tienes permisos de administrador.'), 403);
    }

    const adminProductData = await productService.getAdminProductList();

    return successResponse(adminProductData);

  } catch (error) {
    console.error('[API_ADMIN_PRODUCTS_GET_ERROR]', error);
    return errorHandler(error);
  }
}

/**
 * PUT /api/admin/products
 * Endpoint protegido para actualizar en lote el estado de varios productos.
 */
export async function PUT(req: NextRequest) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (session?.dbId === undefined) {
      return errorHandler(new Error('Acceso denegado. Se requiere autenticación.'), 401);
    }

    const user = await userService.getUserById(session.dbId);
    if (user?.role !== 'admin') {
      return errorHandler(new Error('Acceso prohibido. No tienes permisos de administrador.'), 403);
    }

    const body = await req.json();
    const { slugs, status } = body;

    if (!Array.isArray(slugs) || slugs.length === 0 || !status) {
      return errorHandler(new Error('Datos inválidos. Se requiere un array de slugs y un estado.'), 400);
    }

    await productService.bulkUpdateStatus(slugs, status);

    return successResponse({ message: 'Productos actualizados correctamente.' });

  } catch (error) {
    console.error('[API_ADMIN_PRODUCTS_BULK_UPDATE_ERROR]', error);
    return errorHandler(error);
  }
}

// TODO: Implementar POST, PUT, DELETE para la gestión completa de productos.
