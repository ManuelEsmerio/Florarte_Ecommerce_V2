// src/app/api/products/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { productService } from '@/services/productService';
import { categoryService } from '@/services/categoryService';

/**
 * GET /api/products
 * Endpoint público para obtener productos y categorías.
 * Acepta un parámetro opcional `category` para filtrar por slug de categoría.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categorySlug = searchParams.get('category');

    let productsPromise;

    if (categorySlug === 'complemento') {
      productsPromise = productService.getComplementProducts();
    } else if (categorySlug) {
      productsPromise = productService.getPublishedProductsByCategory(categorySlug);
    } else {
      productsPromise = productService.getPublishedProducts();
    }
    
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
