// src/app/api/home/route.ts
import { NextResponse } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { productService } from '@/services/productService';
import { categoryService } from '@/services/categoryService';
import { testimonialService } from '@/services/testimonialService';
import { occasionService } from '@/services/occasionService';
import { getActiveAnnouncements } from '@/services/announcementService';

/**
 * GET /api/home
 * Endpoint público para obtener los datos iniciales de la página principal.
 * Se ha optimizado para ser más ligero y rápido.
 */
export async function GET() {
  try {
    // 1. Ejecutamos todas las promesas de obtención de datos en paralelo.
    const [
      categories,
      testimonials,
      occasions,
      announcements
    ] = await Promise.all([
      categoryService.getHomePageCategories(),
      testimonialService.getApprovedTestimonials(),
      occasionService.getAllOccasions(),
      getActiveAnnouncements(), // Usamos la nueva función
    ]);

    // 2. Construimos el objeto de respuesta.
    const homeData = {
      categories,
      testimonials,
      occasions,
      announcements
    };

    // 3. Devolvemos la respuesta exitosa.
    return successResponse(homeData);

  } catch (error) {
    console.error('[API_HOME_GET_ERROR]', error);
    // 4. Manejamos cualquier error que ocurra durante el proceso.
    return errorHandler(error);
  }
}
