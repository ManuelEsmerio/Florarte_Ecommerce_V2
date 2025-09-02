
// src/app/api/home/route.ts
import { NextResponse } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { productService } from '@/services/productService';
import { categoryService } from '@/services/categoryService';
import { testimonialService } from '@/services/testimonialService';
import { occasionService } from '@/services/occasionService';

/**
 * GET /api/home
 * Endpoint público para obtener los datos iniciales de la página principal.
 * No requiere autenticación.
 */
export async function GET() {
  try {
    // 1. Ejecutamos todas las promesas de obtención de datos en paralelo.
    const [
      recommendedProducts,
      categories,
      testimonials,
      occasions,
    ] = await Promise.all([
      productService.getRecommendedProducts(),
      categoryService.getHomePageCategories(),
      testimonialService.getApprovedTestimonials(),
      occasionService.getAllOccasions(),
    ]);

    // 2. Construimos el objeto de respuesta.
    const homeData = {
      recommendedProducts,
      categories,
      testimonials,
      occasions,
    };

    // 3. Devolvemos la respuesta exitosa.
    return successResponse(homeData);

  } catch (error) {
    console.error('[API_HOME_GET_ERROR]', error);
    // 4. Manejamos cualquier error que ocurra durante el proceso.
    return errorHandler(error);
  }
}
