// src/app/api/products/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { productService } from '@/services/productService';
import { categoryService } from '@/services/categoryService';

/**
 * GET /api/products
 * Endpoint público para obtener productos.
 * Acepta parámetros para filtrar por categoría o por una lista de slugs.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categorySlug = searchParams.get('category');
    const slugsParam = searchParams.get('slugs');

    let productsPromise;

    if (slugsParam) {
      const slugs = slugsParam.split(',');
      productsPromise = productService.getProductsByIds(slugs.map(s => parseInt(s, 10)).filter(id => !isNaN(id)));
    } else if (categorySlug) {
      productsPromise = productService.getPublishedProductsByCategory(categorySlug);
    } else {
      productsPromise = productService.getPublishedProducts();
    }

    // Obtenemos categorías en paralelo, ya que es útil para la página de "Todos los productos"
    const [products, categories] = await Promise.all([
      productsPromise,
      categoryService.getAllCategories(),
    ]);

    const responseData = {
      products,
      categories,
    };

    return successResponse(responseData);

  } catch (error) {
    console.error('[API_PRODUCTS_GET_ERROR]', error);
    return errorHandler(error);
  }
}
