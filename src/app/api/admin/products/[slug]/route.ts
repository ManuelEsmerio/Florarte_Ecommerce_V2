// src/app/api/admin/products/[slug]/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { getDecodedToken, UserSession } from '@/utils/auth';
import { userService } from '@/services/userService';
import { productService } from '@/services/productService';
import type { ProductStatus } from '@/lib/definitions';
import { ZodError } from 'zod';

interface RouteParams {
  params: { slug: string };
}


/**
 * GET /api/admin/products/[slug]
 * Endpoint protegido para obtener los detalles completos de un producto.
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) {
      return errorHandler(new Error('Acceso denegado.'), 401);
    }
    const user = await userService.getUserById(session.dbId);
    if (user?.role !== 'admin') {
      return errorHandler(new Error('Acceso prohibido.'), 403);
    }

    const { slug } = params;
    const product = await productService.getCompleteProductDetailsBySlug(slug);

    if (!product) {
      return errorHandler(new Error('Producto no encontrado.'), 404);
    }

    return successResponse(product);
  } catch (error) {
    console.error(`[API_ADMIN_PRODUCT_GET_ERROR] Slug: ${params.slug}`, error);
    return errorHandler(error);
  }
}


/**
 * PUT /api/admin/products/[slug]
 * Endpoint protegido para actualizar un producto.
 */
export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) {
      return errorHandler(new Error('Acceso denegado.'), 401);
    }
    const user = await userService.getUserById(session.dbId);
    if (user?.role !== 'admin') {
      return errorHandler(new Error('Acceso prohibido.'), 403);
    }

    const { slug } = params;
    
    // Check if it's a simple status update (from toggle) or a full form update
    const contentType = req.headers.get('content-type');
    if (contentType?.includes('application/json')) {
        const body = await req.json();
        if (body.isStatusUpdate && body.productData?.status) {
             const updatedProduct = await productService.updateProductStatus(slug, body.productData.status, session.dbId);
             return successResponse(updatedProduct);
        }
    }

    // Handle full form update with FormData
    const formData = await req.formData();
    const productDataString = formData.get('productData') as string;
    const images = formData.getAll('images') as File[];

    if (!productDataString) {
      return errorHandler(new Error('No se proporcionaron datos del producto.'), 400);
    }

    const productData = JSON.parse(productDataString);
    
    const upsertResult = await productService.updateProduct(slug, productData, images, session.dbId);

    return successResponse({
      product: {
        id: upsertResult.id,
        slug: upsertResult.slug,
        code: upsertResult.code,
      },
      dbResult: {
        result: upsertResult.result,
        message: upsertResult.message,
      }
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return errorHandler(error, 400);
    }
    if (error instanceof SyntaxError) { // JSON.parse error
      return errorHandler(new Error('Los datos del producto tienen un formato JSON inválido.'), 400);
    }
    console.error(`[API_ADMIN_PRODUCT_UPDATE_ERROR] Slug: ${params.slug}`, error);
    return errorHandler(error);
  }
}

/**
 * DELETE /api/admin/products/[slug]
 * Endpoint protegido para realizar un borrado lógico de un producto.
 */
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) {
      return errorHandler(new Error('Acceso denegado.'), 401);
    }
    const user = await userService.getUserById(session.dbId);
    if (user?.role !== 'admin') {
      return errorHandler(new Error('Acceso prohibido.'), 403);
    }

    const { slug } = params;
    const success = await productService.softDeleteProduct(slug, session.dbId);

    if (!success) {
      return errorHandler(new Error('No se pudo eliminar el producto.'), 404);
    }

    return successResponse({ message: 'Producto eliminado correctamente (borrado lógico).' });
  } catch (error) {
    console.error(`[API_ADMIN_PRODUCT_DELETE_ERROR] Slug: ${params.slug}`, error);
    return errorHandler(error);
  }
}
