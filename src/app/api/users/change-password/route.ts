// src/app/api/users/change-password/route.ts
import { NextRequest } from 'next/server';
import { getDecodedToken, UserSession } from '@/utils/auth';
import { successResponse, errorHandler } from '@/utils/api-utils';
import * as z from 'zod';
import { getAuth } from 'firebase-admin/auth';

const passwordSchema = z.object({
  newPassword: z.string().min(6, 'La nueva contraseña debe tener al menos 6 caracteres.'),
});

export async function POST(req: NextRequest) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session?.dbId || !session.firebaseUid) {
      return errorHandler(new Error('No autorizado.'), 401);
    }
    
    const body = await req.json();
    const validation = passwordSchema.safeParse(body);
    if (!validation.success) {
      const errorMessages = validation.error.issues.map(issue => issue.message).join(' ');
      return errorHandler(new Error(errorMessages), 400);
    }
    
    const { newPassword } = validation.data;

    await getAuth().updateUser(session.firebaseUid, {
        password: newPassword
    });
    
    return successResponse({ message: 'Contraseña actualizada correctamente.' }, 200);

  } catch (error: any) {
    let message = 'No se pudo cambiar la contraseña.';
    if(error.code === 'auth/weak-password') {
        message = 'La nueva contraseña es demasiado débil.';
    }
    return errorHandler(new Error(message));
  }
}
