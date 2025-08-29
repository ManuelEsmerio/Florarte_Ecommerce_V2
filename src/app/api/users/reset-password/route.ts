// src/app/api/users/reset-password/route.ts
import { NextRequest } from 'next/server';
import { getAuth } from 'firebase-admin/auth';
import { successResponse, errorHandler } from '@/utils/api-utils';

export async function POST(req: NextRequest) {
  try {
    const { token, password } = await req.json();
    if (!token || !password) {
      return errorHandler(new Error('Faltan el token y la nueva contraseña.'), 400);
    }
    
    // Restablecer la contraseña usando el token (oobCode)
    await getAuth().confirmPasswordReset(token, password);
    
    return successResponse({
      message: 'Tu contraseña ha sido restablecida con éxito. Ahora puedes iniciar sesión.'
    });

  } catch (error: any) {
    let message = 'No se pudo restablecer la contraseña.';
    if(error.code === 'auth/expired-action-code') {
        message = 'El enlace ha expirado. Por favor, solicita uno nuevo.';
    } else if (error.code === 'auth/invalid-action-code') {
        message = 'El enlace no es válido. Puede que ya haya sido utilizado.';
    } else if (error.code === 'auth/weak-password') {
        message = 'La contraseña es demasiado débil. Debe tener al menos 6 caracteres.';
    }
    
    console.error('Error al restablecer contraseña:', error);
    return errorHandler(new Error(message));
  }
}
