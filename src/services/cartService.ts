
// src/services/cartService.ts
import { cartRepository } from '@/repositories/cartRepository';
import { mapDbCartItemToCartItem } from '@/mappers/cartMapper';
import type { CartItem } from '@/lib/definitions';
import { saveCartPhoto } from './file.service';

interface ItemParams {
  sessionId: string | null;
  userId: number | null;
  productId: number;
  variantId: number | null;
  quantity: number;
  customPhotoId: number | null;
  customPhotoUrl: string | null;
  customPhotoFile?: File | null;
  deliveryDate?: string | null;
  deliveryTimeSlot?: string | null;
  isComplement?: boolean;
  parentCartItemId?: number | null;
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
   * Determina si el item es un complemento y llama al SP correspondiente.
   */
  async upsertItem(params: ItemParams & { mode: 'add' | 'set' }) {
    if (!params.sessionId && !params.userId) {
      throw new Error('Se requiere una sesión o un usuario para modificar el carrito.');
    }
    
    let finalPhotoUrl = params.customPhotoUrl;
    if (params.customPhotoFile) {
        const sessionId = params.sessionId || `user_${params.userId}`;
        if (!sessionId) throw new Error('No se pudo determinar un identificador de sesión para guardar la foto.');
        finalPhotoUrl = await saveCartPhoto(params.customPhotoFile, sessionId, params.productId);
    }
    
    // Ramificación de la lógica: si es un complemento, usa el nuevo SP.
    if (params.isComplement && params.parentCartItemId) {
        return cartRepository.upsertComplement({
            sessionId: params.sessionId,
            userId: params.userId,
            parentCartItemId: params.parentCartItemId,
            productId: params.productId,
            variantId: params.variantId,
            quantity: params.quantity,
            customPhotoId: null, // customPhotoId no se usa directamente en el SP de complementos
            customPhotoUrl: finalPhotoUrl
        });
    }

    // Si no, usa el SP original para productos normales.
    return cartRepository.upsertItem({ ...params, customPhotoUrl: finalPhotoUrl });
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
        mode: 'add',
        productId: item.product_id,
        variantId: item.variant_id,
        quantity: item.quantity,
        customPhotoId: item.custom_photo_id,
        customPhotoUrl: item.custom_photo_url,
        deliveryDate: item.delivery_date,
        deliveryTimeSlot: item.delivery_time_slot,
      });
    }

    // Después de transferir todos los artículos, eliminamos el carrito del invitado.
    await cartRepository.deleteBySessionId(sessionId);

    return {
      merged: guestItems.length,
      items: lastResult?.totalItems ?? 0,
      subtotal: lastResult?.subtotal ?? 0,
    };
  }
};
