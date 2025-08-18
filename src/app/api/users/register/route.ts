// src/app/api/users/register/route.ts
import * as userService from '@/services/userService';
import { errorHandler, successResponse } from '@/utils/api-utils';
import { NextRequest } from 'next/server';
import * as z from 'zod';
import { getDecodedToken } from '@/lib/utils/auth';

const registerSchema = z.object({
  name: z.string().min(3),
});

export async function POST(req: NextRequest) {
  try {
    const decodedToken = await getDecodedToken(req);
    if (!decodedToken || !decodedToken.uid || !decodedToken.email) {
        return errorHandler(new Error('Token de Firebase inválido o ausente.'), 401);
    }
    
    const body = await req.json();
    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      return errorHandler(new Error('Datos de registro inválidos.'), 400);
    }
    
    const { name } = validation.data;
    const { uid: firebase_uid, email } = decodedToken;

    const newUser = await userService.registerUser({ name, email, firebase_uid });

    return successResponse(newUser, 201); // 201 Created

  } catch (error: any) {
    const statusCode = error.message.includes('ya existe') ? 409 : 500;
    return errorHandler(error, statusCode);
  }
}
