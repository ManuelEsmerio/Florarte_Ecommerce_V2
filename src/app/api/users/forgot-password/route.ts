// src/app/api/users/forgot-password/route.ts
import { NextRequest } from 'next/server';
import { getAuth } from 'firebase-admin/auth';
import { successResponse, errorHandler } from '@/utils/api-utils';

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) {
      return errorHandler(new Error('El correo electrónico es requerido.'), 400);
    }
    
    // Generar el enlace de restablecimiento de contraseña
    const actionCodeSettings = {
      url: `${process.env.NEXT_PUBLIC_SITE_URL}/login`, // URL a la que se redirigirá después
      handleCodeInApp: false, // O true si lo manejas en la app
    };
    
    const link = await getAuth().generatePasswordResetLink(email, actionCodeSettings);
    
    // Aquí deberías tener tu lógica para enviar el correo electrónico.
    // Por simplicidad, este ejemplo solo devuelve el enlace.
    // En una aplicación real, usarías un servicio como Nodemailer, SendGrid, etc.
    // await emailService.sendPasswordResetEmail(email, link);
    
    return successResponse({
      message: 'Si existe una cuenta con ese correo, recibirás un enlace para restablecer tu contraseña.'
    });

  } catch (error: any) {
    // Para no revelar si un correo electrónico existe o no,
    // siempre devolvemos una respuesta genérica de éxito en caso de error de "usuario no encontrado".
    if (error.code === 'auth/user-not-found') {
      return successResponse({
        message: 'Si existe una cuenta con ese correo, recibirás un enlace para restablecer tu contraseña.'
      });
    }
    console.error('Error al solicitar restablecimiento de contraseña:', error);
    return errorHandler(error);
  }
}
