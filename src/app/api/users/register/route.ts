import * as userService from '@/services/userService';
import { errorHandler, successResponse } from '@/utils/api-utils';
import { NextRequest } from 'next/server';
import * as z from 'zod';

const registerSchema = z.object({
  name: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      // Usamos el errorHandler con un error de validación
      return errorHandler(new Error('Datos de registro inválidos.'), 400);
    }
    
    // El servicio puede lanzar un error si el email ya existe
    const newUser = await userService.registerUser(validation.data);

    // Usamos el successResponse para devolver el usuario creado
    return successResponse(newUser, 201); // 201 Created

  } catch (error: any) {
    // El errorHandler ahora capturará y formateará el error correctamente
    // y le asignará el código de estado apropiado si el servicio lo lanzó.
    const statusCode = error.message.includes('ya existe') ? 409 : 500;
    return errorHandler(error, statusCode);
  }
}
