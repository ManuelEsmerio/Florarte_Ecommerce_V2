// src/app/api/users/[id]/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import * as userService from '@/services/userService';
import { getDecodedToken, UserSession } from '@/utils/auth';

interface RouteParams {
  params: { id: string };
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    const requestedUserId = parseInt(params.id, 10);

    if (!session || isNaN(requestedUserId) || session.dbId !== requestedUserId) {
      return errorHandler(new Error('No autorizado.'), 403);
    }
    
    const user = await userService.getUserById(session.dbId);
    
    return successResponse(user, 200);

  } catch (error: any) {
    return errorHandler(error, 500);
  }
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    const requestedUserId = parseInt(params.id, 10);

    if (!session || isNaN(requestedUserId) || session.dbId !== requestedUserId) {
      return errorHandler(new Error('Acción no permitida. Solo puedes modificar tu propio perfil.'), 403);
    }

    const body = await req.json();
    
    const updatedUser = await userService.updateUser(session.dbId, body);

    return successResponse(updatedUser, 200);

  } catch (error: any) {
    if (error.message.includes('ya está en uso')) {
      return errorHandler(error, 409); // Conflict
    }
    return errorHandler(error, 500);
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    const requestedUserId = parseInt(params.id, 10);

    if (!session || isNaN(requestedUserId) || session.dbId !== requestedUserId) {
      return errorHandler(new Error('Acción no permitida.'), 403);
    }

    await userService.deleteUser(session.dbId);

    return successResponse({ message: "Cuenta eliminada correctamente" }, 200);
    
  } catch (error: any) {
     return errorHandler(error);
  }
}
