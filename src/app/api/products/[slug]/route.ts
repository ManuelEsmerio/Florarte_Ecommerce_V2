

// src/app/api/products/[slug]/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { productService } from '@/services/productService';

interface RouteParams {
  params: { slug: string };
}

/**
 * GET /api/products/[slug]
 * Endpoint público para obtener los detalles completos de un producto,
 * junto con productos complementarios y relacionados.
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { slug } = params;

    const product = await productService.getCompleteProductDetailsBySlug(slug);

    if (!product) {
      return errorHandler(new Error('Producto no encontrado'), 404);
    }
    
    // Ahora, obtenemos productos relacionados de la misma categoría.
    const [relatedProducts, complementProducts] = await Promise.all([
      productService.findRelatedProducts(product.category.id, product.id),
      productService.getComplementProducts(),
    ]);
    
    return successResponse({
      product,
      relatedProducts,
      complementProducts,
    });

  } catch (error) {
    console.error(`[API_PRODUCT_DETAIL_ERROR] Slug: ${params.slug}`, error);
    return errorHandler(error);
  }
}
