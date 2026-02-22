// src/app/api/admin/products/[slug]/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { getDecodedToken, UserSession } from '@/utils/auth';
import { userService } from '@/services/userService';
import { productService } from '@/services/productService';
import { ZodError } from 'zod';

interface RouteParams {
  params: Promise<{ slug: string }>;
}

/**
 * GET /api/admin/products/[slug]
 * Endpoint protegido para obtener los detalles completos de un producto.
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  const { slug } = await params;
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) {
      return errorHandler(new Error('Acceso denegado.'), 401);
    }
    const user = await userService.getUserById(session.dbId);
    if (user?.role !== 'admin') {
      return errorHandler(new Error('Acceso prohibido.'), 403);
    }

    const product = await productService.getCompleteProductDetailsBySlug(slug);

    if (!product) {
      return errorHandler(new Error('Producto no encontrado.'), 404);
    }

    return successResponse(product);
  } catch (error) {
    console.error(`[API_ADMIN_PRODUCT_GET_ERROR] Slug: ${slug}`, error);
    return errorHandler(error);
  }
}

/**
 * PUT /api/admin/products/[slug]
 * Endpoint protegido para actualizar un producto.
 */
export async function PUT(req: NextRequest, { params }: RouteParams) {
  const { slug } = await params;
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) {
      return errorHandler(new Error('Acceso denegado.'), 401);
    }
    const user = await userService.getUserById(session.dbId);
    if (user?.role !== 'admin') {
      return errorHandler(new Error('Acceso prohibido.'), 403);
    }

    const contentType = req.headers.get('content-type');
    if (contentType?.includes('application/json')) {
        const body = await req.json();
        if (body.isStatusUpdate && body.productData?.status) {
             const updatedProduct = await productService.updateProductStatus(slug, body.productData.status, session.dbId);
             return successResponse(updatedProduct);
        }
    }

    const formData = await req.formData();
    const productDataString = formData.get('productData') as string;
    
    if (!productDataString) {
      return errorHandler(new Error('No se proporcionaron datos del producto.'), 400);
    }
    
    const productData = JSON.parse(productDataString);
    
    const imageFiles: { main: File[], variants: { index: number, files: File[] }[] } = {
        main: formData.getAll('images') as File[],
        variants: []
    };

    productData.variants?.forEach((variant: any, index: number) => {
        const variantImages = formData.getAll(`variant_${index}_images`) as File[];
        if (variantImages.length > 0) {
            imageFiles.variants.push({ index, files: variantImages });
        }
    });
    
    const upsertResult = await productService.updateProduct(slug, productData, imageFiles, session.dbId);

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
    console.error(`[API_ADMIN_PRODUCT_UPDATE_ERROR] Slug: ${slug}`, error);
    return errorHandler(error);
  }
}

/**
 * DELETE /api/admin/products/[slug]
 * Endpoint protegido para realizar un borrado lógico de un producto.
 */
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const { slug } = await params;
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) {
      return errorHandler(new Error('Acceso denegado.'), 401);
    }
    const user = await userService.getUserById(session.dbId);
    if (user?.role !== 'admin') {
      return errorHandler(new Error('Acceso prohibido.'), 403);
    }

    const success = await productService.softDeleteProduct(slug, session.dbId);

    if (!success) {
      return errorHandler(new Error('No se pudo eliminar el producto.'), 404);
    }

    return successResponse({ message: 'Producto eliminado correctamente.' });
  } catch (error) {
    console.error(`[API_ADMIN_PRODUCT_DELETE_ERROR] Slug: ${slug}`, error);
    return errorHandler(error);
  }
}
