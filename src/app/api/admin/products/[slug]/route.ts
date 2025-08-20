
// src/app/api/admin/products/[slug]/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { getDecodedToken, UserSession } from '@/utils/auth';
import { userService } from '@/services/userService';
import { productService } from '@/services/productService';
import type { ProductStatus } from '@/lib/definitions';

interface RouteParams {
  params: { slug: string };
}

/**
 * PUT /api/admin/products/[slug]
 * Endpoint protegido para actualizar un producto. Por ahora, solo actualiza el estado.
 */
export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (session?.dbId === undefined) {
      return errorHandler(new Error('Acceso denegado. Se requiere autenticación.'), 401);
    }
    
    const user = await userService.getUserById(session.dbId);
    if (user?.role !== 'admin') {
      return errorHandler(new Error('Acceso prohibido. No tienes permisos de administrador.'), 403);
    }

    const { slug } = params;
    const body = await req.json();
    const { status } = body;

    if (!status || !['publicado', 'oculto', 'borrador'].includes(status)) {
        return errorHandler(new Error('Estado inválido.'), 400);
    }
    
    await productService.updateProductStatus(slug, status as ProductStatus);

    return successResponse({ message: `Producto ${slug} actualizado a ${status}` });

  } catch (error) {
    console.error(`[API_ADMIN_PRODUCT_UPDATE_ERROR] Slug: ${params.slug}`, error);
    return errorHandler(error);
  }
}
