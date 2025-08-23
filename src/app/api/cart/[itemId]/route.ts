// src/app/api/cart/[itemId]/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorHandler } from '@/utils/api-utils';
import { cartService } from '@/services/cartService';
import { getDecodedToken } from '@/utils/auth';

interface RouteParams {
  params: { itemId: string };
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const { itemId } = params;
    const { quantity } = await req.json();

    if (typeof quantity !== 'number' || quantity < 0) {
      return errorHandler(new Error('Invalid quantity'), 400);
    }
    
    // El servicio ahora necesita el ID de sesión/usuario, pero la operación se basa en el ID del artículo del carrito.
    // La capa de servicio se encargará de obtener el carrito actualizado correctamente.
    const updatedCart = await cartService.updateQuantity(Number(itemId), quantity);
    return successResponse(updatedCart);
  } catch (error) {
    return errorHandler(error);
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const { itemId } = params;
    const updatedCart = await cartService.removeFromCart(Number(itemId));
    return successResponse(updatedCart);
  } catch (error) {
    return errorHandler(error);
  }
}
