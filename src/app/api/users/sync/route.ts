import { NextRequest } from 'next/server';
import { auth as firebaseAdminAuth } from '@/lib/firebase-admin';
import { userService } from '@/services/userService';
import { successResponse, errorHandler } from '@/utils/api-utils';

export async function POST(req: NextRequest) {
  try {
    const { idToken } = await req.json();
    if (!idToken) {
      return errorHandler(new Error('Token no proporcionado.'), 400);
    }
    
    // 1. Verifica el token de Firebase.
    const decodedToken = await firebaseAdminAuth.verifyIdToken(idToken);
    
    // 2. Delega toda la lógica de "buscar o crear" al servicio.
    const user = await userService.syncUser(decodedToken);
    
    // 3. Devuelve el usuario de la base de datos, ya mapeado y seguro.
    return successResponse(user);

  } catch (error) {
    console.error('[API_SYNC_ERROR]', error);
    return errorHandler(error);
  }
}
