
import { NextRequest } from 'next/server';
import { emailService } from '@/lib/services/email.service';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    await emailService.sendTestEmail();
    return successResponse({ message: `Correo de prueba enviado a ${process.env.ADMIN_EMAIL}. Revisa tu bandeja de entrada.` });
  } catch (error) {
    if (error instanceof Error) {
        // Check for common SMTP authentication errors
        if ((error as any).code === 'EAUTH' || error.message.includes('Invalid login')) {
            return new NextResponse(
                JSON.stringify({ 
                title: 'Error de Autenticación SMTP',
                message: 'No se pudo iniciar sesión en el servidor de correo. Por favor, verifica que las variables de entorno SMTP_USER y SMTP_PASSWORD en tu archivo .env.local sean correctas. Si usas Gmail, podrías necesitar una "Contraseña de Aplicación".' 
                }),
                { status: 503, headers: { 'Content-Type': 'application/json' } }
            );
        }
        // Check for connection errors
        if ((error as any).code === 'ECONNREFUSED' || error.message.includes('La configuración SMTP está incompleta')) {
            return new NextResponse(
                JSON.stringify({ 
                title: 'Error de Configuración o Conexión',
                message: 'No se pudo conectar al servidor de correo. Por favor, asegúrate de que las variables de entorno SMTP (HOST, PORT, USER, PASS) en tu archivo .env.local sean correctas y reinicia el servidor de desarrollo.' 
                }),
                { status: 503, headers: { 'Content-Type': 'application/json' } }
            );
        }
    }
    // Handle other errors
    return errorHandler(error);
  }
}
