
// src/app/api/admin/users/[id]/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { getDecodedToken, UserSession } from '@/utils/auth';
import { userService } from '@/services/userService';
import { ZodError } from 'zod';
import { userRepository } from '@/repositories/userRepository';

interface RouteParams {
  params: { id: string };
}

/**
 * PUT /api/admin/users/[id]
 * Endpoint protegido para actualizar un usuario por su ID.
 */
export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) {
      return errorHandler(new Error('Acceso denegado.'), 401);
    }
    const adminUser = await userRepository.findById(session.dbId);
    if (adminUser?.role !== 'admin') {
      return errorHandler(new Error('Acceso prohibido.'), 403);
    }

    const userIdToUpdate = parseInt(params.id, 10);
    const body = await req.json();

    const updatedUser = await userService.updateUserByAdmin(userIdToUpdate, body);
    
    return successResponse(updatedUser);

  } catch (error) {
    if (error instanceof ZodError) {
      return errorHandler(error, 400);
    }
    if (error instanceof Error && error.message.includes('ya está en uso')) {
      return errorHandler(error, 409); // Conflict
    }
    console.error(`[API_ADMIN_USER_UPDATE_ERROR] ID: ${params.id}`, error);
    return errorHandler(error);
  }
}

/**
 * DELETE /api/admin/users/[id]
 * Endpoint protegido para realizar un borrado lógico de un usuario.
 */
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId) {
      return errorHandler(new Error('Acceso denegado.'), 401);
    }
    const adminUser = await userRepository.findById(session.dbId);
    if (adminUser?.role !== 'admin') {
      return errorHandler(new Error('Acceso prohibido.'), 403);
    }
    
    const userIdToDelete = parseInt(params.id, 10);
    if (userIdToDelete === session.dbId) {
      return errorHandler(new Error('No puedes eliminar tu propia cuenta.'), 400);
    }

    await userService.deleteUser(userIdToDelete);

    return successResponse({ message: 'Usuario eliminado correctamente (borrado lógico).' });
  } catch (error) {
    console.error(`[API_ADMIN_USER_DELETE_ERROR] ID: ${params.id}`, error);
    return errorHandler(error);
  }
}
