import { NextRequest } from 'next/server';
import { userService } from '@/services/userService';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { auth as firebaseAdminAuth } from '@/lib/firebase-admin';

export async function POST(req: NextRequest) {
  try {
    const { idToken } = await req.json();
    if (!idToken) {
      return errorHandler(new Error('Token no proporcionado.'), 400);
    }
    
    // 1. Decodifica el token para obtener el UID.
    const decodedToken = await firebaseAdminAuth.verifyIdToken(idToken);
    
    // 2. Llama al servicio de SYNC, que SOLO busca en la BD.
    const user = await userService.syncUser(decodedToken.uid);
    
    return successResponse(user);

  } catch (error) {
    // Si el usuario no se encuentra o el token es inválido, devuelve un error.
    return errorHandler(error, 401);
  }
}
