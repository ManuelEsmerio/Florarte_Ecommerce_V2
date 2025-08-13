
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { userService } from '@/lib/services/user.service';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import bcrypt from 'bcryptjs';
import { applyRateLimit } from '@/lib/utils/rate-limiter';

const loginSchema = z.object({
  email: z.string().email('El correo electrónico es inválido.'),
  password: z.string().min(1, 'La contraseña es requerida.'),
});

export async function POST(req: NextRequest) {
  const ip = req.ip || '127.0.0.1';
  const { limited, message } = await applyRateLimit(ip, 'login');
  if (limited) {
    return errorHandler(new Error(message), 429);
  }

  try {
    const body = await req.json();
    const validation = loginSchema.safeParse(body);
    if (!validation.success) {
      return errorHandler(validation.error, 400);
    }

    const { email, password } = validation.data;
    const user = await userService.findByEmail(email);

    if (!user || !user.password_hash) {
      return errorHandler(new Error('Correo o contraseña incorrectos.'), 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return errorHandler(new Error('Correo o contraseña incorrectos.'), 401);
    }

    const userObject = userService.mapDbUserToUserObject(user);

    return successResponse(userObject);
  } catch (error) {
    return errorHandler(error);
  }
}
