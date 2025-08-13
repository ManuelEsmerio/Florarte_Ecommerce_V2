

import { NextRequest } from 'next/server';
import { getCurrentUser } from '@/lib/controllers/user.controller';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { getDecodedToken, isAdmin } from '@/lib/utils/auth';
import { z } from 'zod';
import { userService } from '@/lib/services/user.service';

export async function GET(req: NextRequest) {
  const decodedToken = await getDecodedToken(req);
  if (!decodedToken) {
    return errorHandler(new Error('No autorizado'), 401);
  }
  
  const { searchParams } = new URL(req.url);

  if (searchParams.has('me')) {
    return getCurrentUser(decodedToken);
  }
  
  if (decodedToken.role !== 'admin') {
    return errorHandler(new Error('Acceso denegado'), 403);
  }

  try {
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const sortBy = searchParams.get('sortBy') || 'id';
    const sortOrder = (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc';
    const search = searchParams.get('search') || undefined;
    const status = searchParams.get('status') || 'active';
    const role = searchParams.get('role') as 'customer' | 'admin' | 'delivery' | undefined;


    const { users, total } = await userService.findAll({
      page,
      limit,
      sortBy,
      sortOrder,
      search,
      status,
      role,
    });
    
    return successResponse({users, total});
  } catch (error) {
    return errorHandler(error);
  }
}

const bulkDeleteSchema = z.object({
  ids: z.array(z.number()).min(1, 'Se requiere al menos un ID de usuario.'),
});

// Bulk delete users
export async function DELETE(req: NextRequest) {
  const decodedToken = await getDecodedToken(req);
  if (!await isAdmin(req) || !decodedToken || !decodedToken.dbId) {
    return errorHandler(new Error('No autorizado'), 401);
  }
  
  try {
    const body = await req.json();
    const validation = bulkDeleteSchema.safeParse(body);
    if (!validation.success) {
        return errorHandler(validation.error);
    }
    const { ids } = validation.data;
    
    if (ids.includes(decodedToken.dbId)) {
      throw new Error('No puedes eliminar tu propia cuenta en una operación en lote.');
    }

    const deletedCount = await userService.bulkDelete(ids, decodedToken.dbId);

    if (deletedCount === 0) {
        return errorHandler(new Error('No se eliminó ningún usuario. Es posible que ya estuvieran eliminados o los IDs no existan.'), 400);
    }

    return successResponse({ deletedCount });

  } catch (error) {
    return errorHandler(error);
  }
}
