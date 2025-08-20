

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
    const formData = await req.formData();
    const productDataString = formData.get('productData') as string;
    const images = formData.getAll('images') as File[];

    if (!productDataString) {
      return errorHandler(new Error('No se proporcionaron datos del producto.'), 400);
    }

    const productData = JSON.parse(productDataString);
    
    // Aquí puedes añadir validación con Zod si lo deseas.
    // const validation = productSchema.safeParse(productData);
    // if (!validation.success) { ... }

    const updatedProduct = await productService.updateProduct(slug, productData, images);

    return successResponse(updatedProduct);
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
