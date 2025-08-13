
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { userService } from '@/lib/services/user.service';
import { emailService } from '@/lib/services/email.service';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { applyRateLimit } from '@/lib/utils/rate-limiter';
import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/utils/auth';

const forgotPasswordSchema = z.object({
  email: z.string().email('Por favor, ingresa un correo electrónico válido.'),
});

export async function POST(req: NextRequest) {
  const ip = req.ip || '127.0.0.1';
  // Use a different rate limit key for admin-initiated resets if needed
  const isRequestFromAdmin = await isAdmin(req);
  const rateLimitKey = isRequestFromAdmin ? 'admin_password_reset' : 'password_reset';

  const { limited, message: limitMessage } = await applyRateLimit(ip, rateLimitKey as any);
  if (limited) {
    return errorHandler(new Error(limitMessage), 429);
  }
  
  try {
    const body = await req.json();
    const validation = forgotPasswordSchema.safeParse(body);
    if (!validation.success) {
      return errorHandler(validation.error);
    }

    const { email } = validation.data;
    const user = await userService.findByEmail(email);

    // Always return a success message to prevent user enumeration,
    // but only send the email if the user actually exists.
    if (user) {
      const token = await userService.generatePasswordResetToken(user.id);
      const userName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
      await emailService.sendPasswordResetEmail(userName, user.email, token);
    }
    
    return successResponse({
      message: 'Si existe una cuenta con ese correo, se ha enviado un enlace para restablecer la contraseña.',
    });

  } catch (error) {
    if (error instanceof Error && (error as any).code === 'ECONNREFUSED') {
       return new NextResponse(
            JSON.stringify({ message: 'No se pudo conectar al servidor de correo. Por favor, verifica que el servicio esté configurado correctamente en las variables de entorno.' }),
            { status: 503, headers: { 'Content-Type': 'application/json' } }
        );
    }
    return errorHandler(error);
  }
}
