// src/app/api/cart/[itemId]/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { cartService } from '@/services/cartService';
import { getSessionId } from '@/utils/session';

interface RouteParams {
  params: { itemId: string };
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const sessionId = getSessionId(req);
    const { itemId } = params;
    const { quantity } = await req.json();

    if (typeof quantity !== 'number' || quantity < 0) {
      return errorHandler(new Error('Invalid quantity'), 400);
    }

    const updatedCart = await cartService.updateQuantity(sessionId, Number(itemId), quantity);
    return successResponse(updatedCart);
  } catch (error) {
    return errorHandler(error);
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const sessionId = getSessionId(req);
    const { itemId } = params;
    
    const updatedCart = await cartService.removeFromCart(sessionId, Number(itemId));
    return successResponse(updatedCart);
  } catch (error) {
    return errorHandler(error);
  }
}
