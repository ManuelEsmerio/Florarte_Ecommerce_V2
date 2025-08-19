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
 * junto con productos complementarios y recomendados.
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { slug } = params;

    const [product, recommendedProducts, complementProducts] = await Promise.all([
      productService.getCompleteProductDetailsBySlug(slug),
      productService.getRecommendedProducts(4, slug), // Obtener recomendaciones, excluyendo el producto actual
      productService.getComplementProducts(),
    ]);

    if (!product) {
      return errorHandler(new Error('Producto no encontrado'), 404);
    }
    
    // El servicio de recomendados ya podría excluir el slug, pero lo filtramos de nuevo por seguridad.
    const filteredRecommended = recommendedProducts.filter(p => p.slug !== slug);

    return successResponse({
      product,
      recommendedProducts: filteredRecommended,
      complementProducts,
    });

  } catch (error) {
    console.error(`[API_PRODUCT_DETAIL_ERROR] Slug: ${params.slug}`, error);
    return errorHandler(error);
  }
}
