// src/app/api/cart/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { cartService } from '@/services/cartService';
import { getSession } from '@/utils/session'; 
import { ZodError } from 'zod';

export async function GET(req: NextRequest) {
  try {
    const { id: sessionId, user } = await getSession(req);
    const cartItems = await cartService.getCart(sessionId, user?.dbId || null);
    
    const response = NextResponse.json({ success: true, data: cartItems });
    
    // Set session cookie if it's a new session
    if (!user) { // Only set for guest users
        response.cookies.set('session_id', sessionId, {
          httpOnly: true,
          secure: process.env.NODE_ENV !== 'development',
          maxAge: 60 * 60 * 24 * 30, // 30 days
          path: '/',
        });
    }

    return response;
  } catch (error) {
    return errorHandler(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { id: sessionId, user } = await getSession(req);
    const body = await req.json();
    
    // Basic validation
    if (!body.productId || !body.quantity || !body.deliveryDate || !body.deliveryTime) {
        return errorHandler(new Error("Faltan datos del producto."), 400);
    }
    
    const updatedCart = await cartService.addToCart({
      sessionId,
      userId: user?.dbId || null,
      productId: body.productId,
      variantId: body.variantId || null,
      quantity: body.quantity,
      deliveryDate: body.deliveryDate,
      deliveryTime: body.deliveryTime,
    });
    
    return successResponse(updatedCart, 201);
  } catch (error) {
    if (error instanceof ZodError) {
        return errorHandler(error, 400);
    }
    return errorHandler(error);
  }
}

export async function DELETE(req: NextRequest) {
    try {
        const { id: sessionId, user } = await getSession(req);
        await cartService.clearCart(sessionId, user?.dbId || null);
        return successResponse({ message: 'Cart cleared successfully' });
    } catch(error) {
        return errorHandler(error);
    }
}
