
import { NextRequest } from 'next/server';
import { getDecodedToken } from '@/lib/utils/auth';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { z } from 'zod';
import { userService } from '@/lib/services/user.service';

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
});

export async function POST(req: NextRequest) {
  const decodedToken = await getDecodedToken(req);
  if (!decodedToken || !decodedToken.dbId) {
    return errorHandler(new Error('No autorizado'), 401);
  }

  try {
    const body = await req.json();
    const validation = changePasswordSchema.safeParse(body);
    if (!validation.success) {
        return errorHandler(validation.error);
    }
    
    const { currentPassword, newPassword } = validation.data;
    const result = await userService.changePassword(decodedToken.dbId, currentPassword, newPassword);

    if (!result.success) {
        return errorHandler(new Error(result.message), 400);
    }
    
    return successResponse(result);

  } catch (error) {
    return errorHandler(error);
  }
}
