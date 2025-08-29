import { NextRequest } from 'next/server';
import { userService } from '@/services/userService';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { auth as firebaseAdminAuth } from '@/lib/firebase-admin';

export async function POST(req: NextRequest) {
  try {
    const { idToken, name } = await req.json();
    if (!idToken) return errorHandler(new Error('Datos incompletos.'), 400);

    const decodedToken = await firebaseAdminAuth.verifyIdToken(idToken);
    
    const newUser = await userService.registerUser(decodedToken, name);

    return successResponse(newUser, 201); // 201 Created
  } catch (error) {
    return errorHandler(error, 409); // 409 Conflict para email duplicado
  }
}
