
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { userService } from '@/lib/services/user.service';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { applyRateLimit } from '@/lib/utils/rate-limiter';

const resetPasswordSchema = z.object({
  token: z.string().min(1, 'El token es requerido.'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
});

export async function POST(req: NextRequest) {
  const ip = req.ip || '127.0.0.1';
  const { limited, message: limitMessage } = await applyRateLimit(ip, 'password_reset');
  if (limited) {
    return errorHandler(new Error(limitMessage), 429);
  }

  try {
    const body = await req.json();
    const validation = resetPasswordSchema.safeParse(body);
    if (!validation.success) {
      return errorHandler(validation.error);
    }

    const { token, password } = validation.data;
    const result = await userService.resetPassword(token, password);

    if (!result.success) {
      return new Response(JSON.stringify({ message: result.message }), { status: 400 });
    }

    return successResponse({ message: result.message });
  } catch (error) {
    return errorHandler(error);
  }
}
