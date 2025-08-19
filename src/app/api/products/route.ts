
// src/app/api/products/route.ts
import { NextResponse } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { productService } from '@/services/productService';
import { categoryService } from '@/services/categoryService';

/**
 * GET /api/products
 * Endpoint público para obtener todos los productos y categorías para el catálogo.
 */
export async function GET() {
  try {
    const [products, categories] = await Promise.all([
      productService.getPublishedProducts(),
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
