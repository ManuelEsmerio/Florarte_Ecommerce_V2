// src/app/api/users/change-password/route.ts
import { NextRequest } from 'next/server';
import { userService } from '@/services/userService';
import { getDecodedToken, UserSession } from '@/utils/auth';
import { successResponse, errorHandler } from '@/utils/api-utils';
import * as z from 'zod';

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'La contraseña actual es requerida.'),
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
    
    const { currentPassword, newPassword } = validation.data;

    await userService.changePassword(session.dbId, session.firebaseUid, currentPassword, newPassword);
    
    return successResponse({ message: 'Contraseña actualizada correctamente.' }, 200);

  } catch (error: any) {
    return errorHandler(error);
  }
}
