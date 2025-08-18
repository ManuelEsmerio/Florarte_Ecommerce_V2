// src/app/api/users/sync/route.ts
import { NextRequest } from 'next/server';
import * as userService from '@/services/userService';
import * as userRepo from '@/repositories/userRepository';
import { getDecodedToken } from '@/lib/utils/auth';
import { successResponse, errorHandler } from '@/utils/api-utils';

export async function POST(req: NextRequest) {
  try {
    const decodedToken = await getDecodedToken(req);

    if (!decodedToken || !decodedToken.uid || !decodedToken.email) {
      return errorHandler(new Error('Token de Firebase inválido.'), 401);
    }

    // Buscamos al usuario en nuestra base de datos por su Firebase UID.
    let user = await userRepo.findByFirebaseUid(decodedToken.uid);

    // Si no existe, lo creamos (esto puede pasar si se registró con un proveedor social
    // o si el registro en nuestra BD falló en su momento).
    if (!user) {
        user = await userService.findOrCreateUser(decodedToken.uid, decodedToken.email, decodedToken.name || 'Usuario');
    }

    // Devolvemos el usuario de nuestra base de datos, que es la fuente de verdad para la app.
    return successResponse(user, 200);

  } catch (error: any) {
    return errorHandler(error, 500);
  }
}
