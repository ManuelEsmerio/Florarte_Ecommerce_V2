import * as userService from '@/services/userService';
import { errorHandler, successResponse } from '@/utils/api-utils';
import { NextRequest } from 'next/server';
import * as z from 'zod';

const loginSchema = z.object({
  email: z.string().email('Se requiere un correo electrónico válido.'),
  password: z.string().min(1, 'La contraseña no puede estar vacía.'),
});

export async function POST(req: NextRequest) {
  console.log('API login route reached');
  try {
    const body = await req.json();
    const validation = loginSchema.safeParse(body);
    if (!validation.success) {
      // Usamos el errorHandler con un error de validación
      return errorHandler(new Error('Datos de login inválidos.'), 400);
    }
    
    // El servicio puede lanzar un error si el email ya existe
    const user = await userService.loginUser(validation.data);

    // Usamos el successResponse para devolver el usuario creado
    return successResponse(user, 200); // 200 OK

  } catch (error: any) {
    // El errorHandler ahora capturará y formateará el error correctamente
    // y le asignará el código de estado apropiado si el servicio lo lanzó.
    const statusCode = error.message.includes('ya existe') ? 409 : 500;
    return errorHandler(error, statusCode);
  }
}
