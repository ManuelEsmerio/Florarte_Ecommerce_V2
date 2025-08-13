

import { NextRequest, NextResponse } from 'next/server';
import {
  getProducts,
  createProduct,
} from '@/lib/controllers/product.controller';
import { isAdmin, getDecodedToken } from '@/lib/utils/auth';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { productService } from '@/lib/services/product.service';
import { z } from 'zod';

export async function GET(req: NextRequest) {
  return getProducts(req);
}

export async function POST(req: NextRequest) {
  const isRequestFromAdmin = await isAdmin(req);
  if (!isRequestFromAdmin) {
    return errorHandler(new Error('No autorizado'), 403);
  }
  return createProduct(req);
}

const bulkUpdateStatusSchema = z.object({
  slugs: z.array(z.string()).min(1),
  status: z.enum(['publicado', 'oculto', 'borrador']),
});

// Bulk update product status
export async function PUT(req: NextRequest) {
  const decodedToken = await getDecodedToken(req);
  if (!decodedToken || decodedToken.role !== 'admin' || !decodedToken.dbId) {
    return errorHandler(new Error('No autorizado'), 401);
  }

  try {
    const body = await req.json();
    const validation = bulkUpdateStatusSchema.safeParse(body);
    if (!validation.success) {
      return errorHandler(validation.error, 400);
    }
    
    const { slugs, status } = validation.data;
    await productService.bulkUpdateStatus(slugs, status, decodedToken.dbId);

    return successResponse({ message: 'Productos actualizados correctamente' });
  } catch (error) {
    return errorHandler(error);
  }
}
