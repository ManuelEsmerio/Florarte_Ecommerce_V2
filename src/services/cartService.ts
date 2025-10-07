// src/services/cartService.ts
import { cartRepository } from '../repositories/cartRepository';
import { mapDbCartItemToCartItem } from '../mappers/cartMapper';
import type { CartItem, Product } from '@/lib/definitions';
import { saveCartPhoto } from './file.service';

interface ItemParams {
  mode?: 'add' | 'set';
  sessionId: string | null;
  userId: number | null;
  productId: number;
  variantId: number | null;
  quantity: number;
  unitPrice?: number;
  customPhotoUrl: string | null;
  customPhotoFile?: File | null;
  isComplement?: boolean;
  parentCartItemId?: string;
}

interface GetContentsParams {
  sessionId: string | null;
  userId: number | null;
}

export const cartService = {
  /**
   * Obtiene el contenido completo del carrito.
   */
  async getCartContents(params: GetContentsParams): Promise<{ items: CartItem[], totalItems: number, subtotal: number, coupon: any | null }> {
    if (!params.sessionId && !params.userId) {
      return { items: [], totalItems: 0, subtotal: 0, coupon: null };
    }
    
    // Revalidar cupones antes de obtener el contenido
    await cartRepository.revalidateCoupons(params);
    
    const { items: dbItems, totals, coupon } = await cartRepository.getContents(params);

    const items = dbItems.map(mapDbCartItemToCartItem);
    
    return {
      items,
      totalItems: totals.totalItems,
      subtotal: totals.subtotal,
      coupon: coupon,
    };
  },

  /**
   * Llama al repositorio para realizar una operación de upsert en el carrito.
   * Usado principalmente para AÑADIR nuevos productos.
   */
  async upsertItem(params: ItemParams) {
    if (!params.sessionId && !params.userId) {
      throw new Error('Se requiere una sesión o un usuario para modificar el carrito.');
    }
    
    let finalPhotoUrl = params.customPhotoUrl;
    let customPhotoId: string | null = null;

    if (params.customPhotoFile) {
        const sessionId = params.sessionId || `user_${params.userId}`;
        if (!sessionId) throw new Error('No se pudo determinar un identificador de sesión para guardar la foto.');
        
        const {filePath, fileUUID} = await saveCartPhoto(params.customPhotoFile, sessionId, params.productId);
        finalPhotoUrl = filePath;
        customPhotoId = fileUUID;
    }
    
    const repoParams = {
        ...params,
        unitPrice: params.unitPrice || 0, // Asegurarse de que el precio unitario se pase correctamente
        customPhotoUrl: finalPhotoUrl,
        customPhotoId: customPhotoId,
        mode: params.mode || 'add'
    };
    
    const result = await cartRepository.upsertItem(repoParams);
    
    if (result.result <= 0) {
      throw new Error(result.message);
    }
    
    return result;
  },
  
  /**
   * Actualiza la cantidad de un artículo específico en el carrito.
   */
  async updateQuantity(cartItemId: number, newQuantity: number, identity: GetContentsParams) {
    if (newQuantity < 1) {
      await this.removeItem(cartItemId, identity);
    } else {
      const item = await cartRepository.findItemById(cartItemId);
      if(!item) throw new Error("Artículo no encontrado en el carrito.");

      await this.upsertItem({
        sessionId: identity.sessionId,
        userId: identity.userId,
        productId: item.product_id,
        variantId: item.variant_id,
        quantity: newQuantity,
        unitPrice: item.unit_price,
        customPhotoUrl: item.custom_photo_url,
        mode: 'set'
      });
    }
    await cartRepository.revalidateCoupons(identity);
  },

  /**
   * Elimina un artículo específico del carrito.
   */
  async removeItem(cartItemId: number, identity: GetContentsParams) {
    await cartRepository.deleteItem(cartItemId);
    await cartRepository.revalidateCoupons(identity);
  },

  /**
   * Elimina todos los artículos del carrito para un usuario o sesión.
   */
  async clearCart(identity: GetContentsParams) {
    await cartRepository.clearCart(identity);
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

    for (const item of guestItems) {
      await this.upsertItem({
        sessionId: null, // Pasamos null para que el SP se base en el userId
        userId,
        productId: item.product_id,
        variantId: item.variant_id,
        quantity: item.quantity,
        unitPrice: item.unit_price, // Necesitamos el precio
        customPhotoUrl: item.custom_photo_url,
        mode: 'add'
      });
    }

    // Después de transferir todos los artículos, marcamos los items del carrito de invitado como eliminados.
    // No se borran físicamente para mantener un historial si fuera necesario.
    await cartRepository.assignToUser(sessionId, userId);
    await cartRepository.revalidateCoupons({ userId, sessionId: null });
    
    const finalCart = await this.getCartContents({userId, sessionId: null});

    return {
      merged: guestItems.length,
      items: finalCart.totalItems,
      subtotal: finalCart.subtotal,
    };
  }
};