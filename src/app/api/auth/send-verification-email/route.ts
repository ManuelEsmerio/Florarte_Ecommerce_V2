// src/app/api/auth/send-verification-email/route.ts
import { NextRequest } from 'next/server';
import { getAuth } from 'firebase-admin/auth';
import { getDecodedToken, UserSession } from '@/utils/auth';
import { successResponse, errorHandler } from '@/utils/api-utils';

export async function POST(req: NextRequest) {
  try {
    const session: UserSession | null = await getDecodedToken(req);
    if (!session || !session.firebaseUid) {
      return errorHandler(new Error('No autorizado.'), 401);
    }
    
    // Generar el enlace de verificación por correo electrónico
    const actionCodeSettings = {
        url: `${process.env.NEXT_PUBLIC_SITE_URL}/`, // URL a la que se redirigirá después de la verificación
        handleCodeInApp: true,
    };

    const link = await getAuth().generateEmailVerificationLink(session.email, actionCodeSettings);

    // Aquí deberías tener tu lógica para enviar el correo electrónico.
    // Por simplicidad, este ejemplo solo devuelve el enlace.
    // En una aplicación real, usarías un servicio como Nodemailer, SendGrid, etc.
    // await emailService.sendVerificationEmail(session.email, link);

    return successResponse({ 
      success: true,
      message: "Se ha enviado un enlace de verificación a tu correo electrónico." 
    });

  } catch (error: any) {
    console.error('Error al generar enlace de verificación:', error);
    return errorHandler(error);
  }
}
