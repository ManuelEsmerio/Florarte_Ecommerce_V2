import { NextRequest } from 'next/server';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { isAdmin } from '@/lib/utils/auth';
import { categoryService } from '@/lib/services/category.service';

type RouteParams = {
    params: {
        id: string;
    }
}

// PUT /api/categories/admin/[id]
export async function PUT(req: NextRequest, { params }: RouteParams) {
  if (!await isAdmin(req)) {
    return errorHandler(new Error('No autorizado'), 401);
  }
  try {
    const body = await req.json();
    const updatedCategory = await categoryService.update(Number(params.id), body);
    if (!updatedCategory) {
        return errorHandler(new Error('Categoría no encontrada.'), 404);
    }
    return successResponse(updatedCategory);
  } catch (error) {
    return errorHandler(error);
  }
}

// DELETE /api/categories/admin/[id]
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  if (!await isAdmin(req)) {
    return errorHandler(new Error('No autorizado'), 401);
  }
  try {
    const success = await categoryService.delete(Number(params.id));
     if (!success) {
        return errorHandler(new Error('Categoría no encontrada.'), 404);
    }
    return new Response(null, { status: 204 });
  } catch (error) {
    return errorHandler(error);
  }
}
