

import { NextRequest } from 'next/server';
import { getDecodedToken } from '@/lib/utils/auth';
import { errorHandler, successResponse } from '@/lib/utils/api-utils';
import { z } from 'zod';
import { productService } from '@/lib/services/product.service';

const stockSchema = z.object({
  items: z.array(z.object({
    id: z.number(),
    quantity: z.number().min(1),
  })).min(1, 'El carrito no puede estar vacío.'),
});

// POST /api/checkout/verify-stock
export async function POST(req: NextRequest) {
  const decodedToken = await getDecodedToken(req);
  if (!decodedToken) {
    return errorHandler(new Error('Debes iniciar sesión para verificar el stock.'), 401);
  }

  try {
    const body = await req.json();
    const validation = stockSchema.safeParse(body);

    if (!validation.success) {
      return errorHandler(validation.error);
    }
    
    const { items } = validation.data;
    const outOfStockItems = await productService.verifyStock(items);

    return successResponse({ outOfStockItems });
  } catch (error) {
    return errorHandler(error);
  }
}
