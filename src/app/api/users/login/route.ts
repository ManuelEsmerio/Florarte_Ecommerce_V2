
import { NextRequest } from 'next/server';
import { userService } from '@/services/userService';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { auth as firebaseAdminAuth } from '@/lib/firebase-admin';

export async function POST(req: NextRequest) {
  try {
    const { idToken } = await req.json();
    if (!idToken) return errorHandler(new Error('Token no proporcionado.'), 400);

    const decodedToken = await firebaseAdminAuth.verifyIdToken(idToken);
    
    const user = await userService.loginUser(decodedToken);
    
    return successResponse(user);
  } catch (error) {
    return errorHandler(error, 401); // 401 Unauthorized si el login falla
  }
}
