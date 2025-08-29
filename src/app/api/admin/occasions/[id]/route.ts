// src/app/api/admin/occasions/[id]/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { getDecodedToken, UserSession } from '@/utils/auth';
import { userService } from '@/services/userService';
import { occasionService } from '@/services/occasionService';

interface RouteParams {
  params: { id: string };
}

/**
 * PUT /api/admin/occasions/[id]
 * Actualiza una ocasión existente.
 */
export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) return errorHandler(new Error('Acceso denegado.'), 401);

    const user = await userService.getUserById(session.dbId);
    if (user?.role !== 'admin') return errorHandler(new Error('Acceso prohibido.'), 403);

    const occasionId = parseInt(params.id, 10);
    const body = await req.json();

    const updatedOccasion = await occasionService.updateOccasion(occasionId, body);

    return successResponse(updatedOccasion);
  } catch (error) {
    console.error(`[API_ADMIN_OCCASIONS_PUT_ERROR] ID: ${params.id}`, error);
    return errorHandler(error);
  }
}

/**
 * DELETE /api/admin/occasions/[id]
 * Elimina una ocasión.
 */
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) return errorHandler(new Error('Acceso denegado.'), 401);

    const user = await userService.getUserById(session.dbId);
    if (user?.role !== 'admin') return errorHandler(new Error('Acceso prohibido.'), 403);

    const occasionId = parseInt(params.id, 10);
    await occasionService.deleteOccasion(occasionId);

    return successResponse({ message: 'Ocasión eliminada correctamente.' });
  } catch (error) {
    console.error(`[API_ADMIN_OCCASIONS_DELETE_ERROR] ID: ${params.id}`, error);
    return errorHandler(error);
  }
}
