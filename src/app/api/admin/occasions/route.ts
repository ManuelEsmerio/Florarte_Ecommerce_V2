// src/app/api/admin/occasions/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { getDecodedToken, UserSession } from '@/utils/auth';
import { userService } from '@/services/userService';
import { occasionService } from '@/services/occasionService';

/**
 * GET /api/admin/occasions
 * Obtiene todas las ocasiones.
 */
export async function GET(req: NextRequest) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) return errorHandler(new Error('Acceso denegado.'), 401);
    
    const user = await userService.getUserById(session.dbId);
    if (user?.role !== 'admin') return errorHandler(new Error('Acceso prohibido.'), 403);
    
    const occasions = await occasionService.getAllOccasions();
    return successResponse(occasions);
  } catch (error) {
    console.error('[API_ADMIN_OCCASIONS_GET_ERROR]', error);
    return errorHandler(error);
  }
}

/**
 * POST /api/admin/occasions
 * Crea una nueva ocasión.
 */
export async function POST(req: NextRequest) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) return errorHandler(new Error('Acceso denegado.'), 401);

    const user = await userService.getUserById(session.dbId);
    if (user?.role !== 'admin') return errorHandler(new Error('Acceso prohibido.'), 403);

    const body = await req.json();
    const newOccasion = await occasionService.createOccasion(body);

    return successResponse(newOccasion, 201);
  } catch (error) {
    console.error('[API_ADMIN_OCCASIONS_POST_ERROR]', error);
    return errorHandler(error);
  }
}
