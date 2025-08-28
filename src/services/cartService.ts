
// src/services/cartService.ts
import { cartRepository } from '@/repositories/cartRepository';
import { mapDbCartItemToCartItem } from '@/mappers/cartMapper';
import type { CartItem } from '@/lib/definitions';

interface ItemParams {
  sessionId: string | null;
  userId: number | null;
  productId: number;
  variantId: number | null;
  quantity: number;
  customPhotoId: number | null;
  customPhotoUrl: string | null;
}

interface RemoveItemParams {
  sessionId: string | null;
  userId: number | null;
  productId: number;
  variantId: number | null;
  customPhotoId: number | null;
}

interface GetContentsParams {
  sessionId: string | null;
  userId: number | null;
}

export const cartService = {
  /**
   * Obtiene el contenido completo del carrito.
   */
  async getCartContents(params: GetContentsParams): Promise<{ items: CartItem[], totalItems: number, subtotal: number }> {
    if (!params.sessionId && !params.userId) {
      return { items: [], totalItems: 0, subtotal: 0 };
    }
    const { items: dbItems, totals } = await cartRepository.getContents(params);

    const items = dbItems.map(mapDbCartItemToCartItem);
    
    return {
      items,
      totalItems: totals.totalItems,
      subtotal: totals.subtotal,
    };
  },

  /**
   * Llama al repositorio para realizar una operación de upsert en el carrito.
   */
  async upsertItem(params: ItemParams & { mode: 'add' | 'set' }) {
    if (!params.sessionId && !params.userId) {
      throw new Error('Se requiere una sesión o un usuario para modificar el carrito.');
    }
    return cartRepository.upsertItem(params);
  }
};
