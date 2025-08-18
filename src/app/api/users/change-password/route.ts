// src/app/api/users/change-password/route.ts
import { NextRequest } from 'next/server';
import * as userService from '@/services/userService';
import { getDecodedToken } from '@/lib/utils/auth';
import { successResponse, errorHandler } from '@/utils/api-utils';
import * as z from 'zod';

const passwordSchema = z.object({
  newPassword: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
});

export async function POST(req: NextRequest) {
  try {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || !decodedToken.dbId) {
      return errorHandler(new Error('No autorizado.'), 401);
    }
    
    const body = await req.json();
    const validation = passwordSchema.safeParse(body);
    if (!validation.success) {
      return errorHandler(new Error('La contraseña proporcionada no es válida.'), 400);
    }
    
    const { newPassword } = validation.data;

    const success = await userService.changePassword(decodedToken.dbId, newPassword);
    
    if (!success) {
      throw new Error('No se pudo actualizar la contraseña en la base de datos.');
    }

    return successResponse({ message: 'Contraseña actualizada en la base de datos.' }, 200);

  } catch (error: any) {
    return errorHandler(error, 500);
  }
}
