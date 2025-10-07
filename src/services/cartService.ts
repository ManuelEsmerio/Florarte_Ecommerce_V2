// src/services/cartService.ts
import { cartRepository } from '../repositories/cartRepository';
import { mapDbCartItemToCartItem } from '../mappers/cartMapper';
import type { CartItem, Product } from '@/lib/definitions';
import { saveCartPhoto } from './file.service';

interface ItemParams {
  sessionId: string | null;
  userId: number | null;
  productId: number;
  variantId: number | null;
  quantity: number;
  unitPrice?: number; // Hacemos opcional, ya que puede recalcularse
  isComplement: boolean;
  parentCartItemId: string | null;
  customPhotoUrl: string | null;
  deliveryDate: string | null;
  deliveryTimeSlot: string | null;
  customPhotoId?: string | null;
  mode?: 'add' | 'set';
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
   * Usado para AÑADIR o ESTABLECER la cantidad de productos.
   */
  async upsertItem(params: ItemParams) {
    const { sessionId, userId, productId, variantId, quantity, unitPrice, isComplement, parentCartItemId, customPhotoUrl, deliveryDate, deliveryTimeSlot, mode = 'add' } = params;

    if (!sessionId && !userId) {
      throw new Error('Se requiere una sesión o un usuario para modificar el carrito.');
    }
    
    const repoParams = {
        p_user_id: userId,
        p_session_id: sessionId,
        p_product_id: productId,
        p_variant_id: variantId,
        p_quantity: quantity,
        p_unit_price: unitPrice || 0, // El SP espera un precio, si no se provee, default a 0
        p_is_complement: isComplement ? 1 : 0,
        p_parent_cart_item_id: parentCartItemId ? parseInt(parentCartItemId, 10) : null,
        p_custom_photo_url: customPhotoUrl,
        p_delivery_date: deliveryDate,
        p_delivery_time_slot: deliveryTimeSlot,
        p_mode: mode
    };
    
    const result = await cartRepository.upsertItem(repoParams as any);
    
    return result;
  },
  
  /**
   * Actualiza la cantidad de un artículo específico en el carrito.
   */
  async updateQuantity(cartItemId: number, newQuantity: number, identity: GetContentsParams) {
    if (newQuantity < 1) {
      await this.removeItem(cartItemId, identity);
      return;
    } 

    const item = await cartRepository.findItemById(cartItemId);
    if(!item) throw new Error("Artículo no encontrado en el carrito.");
    
    // Llamamos a upsertItem con el modo 'set'
    await this.upsertItem({
      sessionId: identity.sessionId,
      userId: identity.userId,
      productId: item.product_id,
      variantId: item.variant_id,
      quantity: newQuantity,
      unitPrice: item.unit_price,
      isComplement: !!item.is_complement,
      parentCartItemId: item.parent_cart_item_id,
      customPhotoUrl: item.custom_photo_url,
      deliveryDate: item.delivery_date,
      deliveryTimeSlot: item.delivery_time_slot,
      mode: 'set',
    });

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

    // El SP de merge se encargará de esto en la BD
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