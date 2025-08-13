import { NextRequest } from 'next/server';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { isAdmin } from '@/lib/utils/auth';
import { categoryService } from '@/lib/services/category.service';

// POST /api/categories/admin
export async function POST(req: NextRequest) {
  if (!await isAdmin(req)) {
    return errorHandler(new Error('No autorizado'), 401);
  }
  try {
    const body = await req.json();
    const newCategory = await categoryService.create(body);
    return successResponse(newCategory, 201);
  } catch (error) {
    return errorHandler(error);
  }
}
