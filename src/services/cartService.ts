// src/services/cartService.ts
import { cartRepository } from '@/repositories/cartRepository';
import { productRepository } from '@/repositories/productRepository';
import { mapDbCartItemToCartItem } from '@/mappers/cartMapper';
import type { CartItem, Product, ProductVariant } from '@/lib/definitions';

type AddToCartServiceParams = {
  sessionId: string;
  userId: number | null;
  productId: number;
  variantId: number | null;
  quantity: number;
  deliveryDate: string;
  deliveryTime: string;
};

export const cartService = {
  async getCart(sessionId: string, userId: number | null): Promise<CartItem[]> {
    const dbItems = await cartRepository.findByUserIdOrSessionId(userId, sessionId);
    return dbItems.map(mapDbCartItemToCartItem);
  },

  async addToCart(params: AddToCartServiceParams): Promise<CartItem[]> {
    const { sessionId, userId, productId, variantId, quantity } = params;

    const existingItem = await cartRepository.findItem({ userId, sessionId, productId, variantId });

    if (existingItem) {
      // Item exists, update quantity
      const newQuantity = existingItem.quantity + quantity;
      await cartRepository.updateItemQuantity(existingItem.id, newQuantity);
    } else {
      // Item does not exist, add new item
      const product = await productRepository.findById(productId);
      if (!product) throw new Error('Producto no encontrado.');

      let unitPrice = product.price || 0;
      let stock = product.stock || 0;

      if (variantId) {
        const variants = await productRepository.findVariantsByProductId(productId);
        const variant = variants.find(v => v.id === variantId);
        if (!variant) throw new Error('Variante no encontrada.');
        unitPrice = variant.sale_price ?? variant.price;
        stock = variant.stock;
      }

      if (stock < quantity) {
        throw new Error('No hay suficiente stock para este producto.');
      }

      await cartRepository.addItem({
        sessionId,
        userId,
        productId,
        variantId,
        quantity,
        unitPrice,
        deliveryDate: params.deliveryDate,
        deliveryTime: params.deliveryTime,
      });
    }

    return this.getCart(sessionId, userId);
  },

  async updateQuantity(cartItemId: number, quantity: number): Promise<CartItem[]> {
    const item = await cartRepository.findItemById(cartItemId);
    if (!item) throw new Error("Item not found in cart");

    if (quantity <= 0) {
      await cartRepository.removeItem(cartItemId);
    } else {
      // Here you could add a stock check against the product/variant table
      await cartRepository.updateItemQuantity(cartItemId, quantity);
    }
    return this.getCart(item.session_id, item.user_id);
  },

  async removeFromCart(cartItemId: number): Promise<CartItem[]> {
    const item = await cartRepository.findItemById(cartItemId);
    if (!item) throw new Error("Item not found in cart");
    
    await cartRepository.removeItem(cartItemId);
    return this.getCart(item.session_id, item.user_id);
  },

  async clearCart(sessionId: string, userId: number | null): Promise<boolean> {
    return cartRepository.clearCart(sessionId, userId);
  },

  async mergeCart(sessionId: string, userId: number): Promise<void> {
    await cartRepository.mergeCart(sessionId, userId);
  }
};
