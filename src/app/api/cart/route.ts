// src/app/api/cart/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { cartService } from '@/services/cartService';
import { getSessionId } from '@/utils/session'; // We'll create this utility

export async function GET(req: NextRequest) {
  try {
    const sessionId = getSessionId(req);
    const cartItems = await cartService.getCart(sessionId);
    const response = NextResponse.json({ success: true, data: cartItems });
    
    // Ensure the session cookie is set
    response.cookies.set('session_id', sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV !== 'development',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    });

    return response;
  } catch (error) {
    return errorHandler(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const sessionId = getSessionId(req);
    const body = await req.json();
    
    const { productId, variantId, quantity, customPhotoUrl } = body;
    
    const updatedCart = await cartService.addToCart({
      sessionId,
      productId,
      variantId: variantId || null,
      quantity,
      customPhotoUrl: customPhotoUrl || null,
    });
    
    return successResponse(updatedCart, 201);
  } catch (error) {
    return errorHandler(error);
  }
}

export async function DELETE(req: NextRequest) {
    try {
        const sessionId = getSessionId(req);
        await cartService.clearCart(sessionId);
        return successResponse({ message: 'Cart cleared successfully' });
    } catch(error) {
        return errorHandler(error);
    }
}
