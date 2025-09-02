
// src/services/cartService.ts
import { cartRepository } from '@/repositories/cartRepository';
import { mapDbCartItemToCartItem } from '@/mappers/cartMapper';
import type { CartItem, Product } from '@/lib/definitions';
import { saveCartPhoto } from './file.service';

interface ItemParams {
  sessionId: string | null;
  userId: number | null;
  productId: number;
  variantId: number | null;
  quantity: number;
  customPhotoUrl: string | null;
  customPhotoFile?: File | null;
  isComplement?: boolean;
  parentCartItemId?: string | null;
  cartItemId?: number; // Opcional, para operaciones de borrado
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
  async upsertItem(params: ItemParams) {
    if (!params.sessionId && !params.userId) {
      throw new Error('Se requiere una sesión o un usuario para modificar el carrito.');
    }
    
    let finalPhotoUrl = params.customPhotoUrl;
    if (params.customPhotoFile) {
        const sessionId = params.sessionId || `user_${params.userId}`;
        if (!sessionId) throw new Error('No se pudo determinar un identificador de sesión para guardar la foto.');
        finalPhotoUrl = await saveCartPhoto(params.customPhotoFile, sessionId, params.productId);
    }
    
    const repoParams = {
        ...params,
        customPhotoUrl: finalPhotoUrl
    };

    return cartRepository.upsertItem(repoParams);
  },
  
  /**
   * Actualiza la cantidad de un artículo en el carrito. Si la cantidad es 0, lo elimina.
   */
  async updateQuantity(cartItemId: number, quantity: number, identity: { userId: number | null, sessionId: string | null }) {
    const itemToUpdate = await cartRepository.findItemById(cartItemId);
    if (!itemToUpdate) {
      throw new Error('El artículo no se encontró en el carrito.');
    }

    return this.upsertItem({
      ...identity,
      productId: itemToUpdate.product_id,
      variantId: itemToUpdate.variant_id,
      quantity,
      customPhotoUrl: itemToUpdate.custom_photo_url,
      cartItemId: cartItemId
    });
  },

  /**
   * Elimina un artículo específico del carrito.
   */
  async removeItem(cartItemId: number, identity: { userId: number | null, sessionId: string | null }) {
    return this.updateQuantity(cartItemId, 0, identity);
  },


  /**
   * Fusiona el carrito de un invitado con el de un usuario autenticado.
   */
  async mergeGuestCart(sessionId: string, userId: number): Promise<{ merged: number, items: number, subtotal: number }> {
    const guestItems = await cartRepository.findItemsBySessionId(sessionId);

    if (guestItems.length === 0) {
      const userCart = await this.getCartContents({ userId, sessionId: null });
      return { merged: 0, items: userCart.totalItems, subtotal: userCart.subtotal };
    }

    let lastResult;
    for (const item of guestItems) {
      lastResult = await this.upsertItem({
        sessionId: null, // Pasamos null para que el SP se base en el userId
        userId,
        productId: item.product_id,
        variantId: item.variant_id,
        quantity: item.quantity,
        customPhotoUrl: item.custom_photo_url,
      });
    }

    // Después de transferir todos los artículos, eliminamos el carrito del invitado.
    await cartRepository.deleteBySessionId(sessionId);
    
    const finalCart = await this.getCartContents({userId, sessionId: null});

    return {
      merged: guestItems.length,
      items: finalCart.totalItems,
      subtotal: finalCart.subtotal,
    };
  }
};
