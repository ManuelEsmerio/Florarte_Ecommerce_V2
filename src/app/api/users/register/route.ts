
// src/app/api/users/register/route.ts
import { NextResponse } from 'next/server';
import { z } from 'zod';
import * as userService from '@/services/userService';
import { errorHandler } from '@/lib/utils/errorHandler';
import { successResponse } from '@/lib/utils/api-utils';
import type { User } from '@/lib/definitions';

const registerSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  email: z.string().email('Por favor, ingresa un correo electrónico válido.'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validation = registerSchema.safeParse(body);

    if (!validation.success) {
      // Extrae el primer mensaje de error para simplicidad
      const message = validation.error.errors[0]?.message || 'Datos de entrada inválidos.';
      return errorHandler(new Error(message), 400);
    }
    
    // Llama al servicio para manejar la lógica de negocio
    const newUser = await userService.registerUser(validation.data);

    // No incluimos la contraseña en la respuesta
    const { password: _, ...userWithoutPassword } = newUser as User & { password?: string };

    return successResponse(userWithoutPassword, 201);

  } catch (error: any) {
    // El servicio puede lanzar un error si el email ya existe
    const statusCode = error.message.includes('ya existe') ? 409 : 500;
    return errorHandler(error, statusCode);
  }
}
