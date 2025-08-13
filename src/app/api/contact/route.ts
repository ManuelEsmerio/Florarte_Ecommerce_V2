
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { emailService } from '@/lib/services/email.service';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';

const contactSchema = z.object({
  name: z.string().min(3, 'El nombre es requerido.'),
  email: z.string().email('Por favor, ingresa un correo válido.'),
  subject: z.string().min(5, 'El asunto es muy corto.'),
  message: z.string().min(10, 'El mensaje es muy corto.'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = contactSchema.safeParse(body);

    if (!validation.success) {
      return errorHandler(validation.error);
    }

    const { name, email, subject, message } = validation.data;
    
    await emailService.sendContactFormEmail(name, email, subject, message);

    return successResponse({ message: 'Mensaje enviado con éxito' });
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
