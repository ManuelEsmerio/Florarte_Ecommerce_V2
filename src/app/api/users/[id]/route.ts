
// src/app/api/users/[id]/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import * as userService from '@/services/userService';
import { getDecodedToken, isAuthenticated } from '@/lib/utils/auth';

interface RouteParams {
  params: { id: string };
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const token = getDecodedToken(req);
    if (!token || !token.dbId) {
      return errorHandler(new Error('No autorizado.'), 401);
    }
    
    const userId = parseInt(params.id, 10);
    if (isNaN(userId) || userId !== token.dbId) {
      return errorHandler(new Error('Acción no permitida. Solo puedes modificar tu propio perfil.'), 403);
    }

    const body = await req.json();
    
    const updatedUser = await userService.updateUser(userId, body);

    return successResponse(updatedUser, 200);

  } catch (error: any) {
    // Si el servicio lanza un error de email duplicado, devolvemos un 409
    if (error.message.includes('ya está en uso')) {
      return errorHandler(error, 409);
    }
    return errorHandler(error, 500);
  }
}
