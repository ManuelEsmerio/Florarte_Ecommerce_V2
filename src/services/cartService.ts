// src/services/cartService.ts
import { cartRepository } from '@/repositories/cartRepository';
import { productRepository } from '@/repositories/productRepository';
import { mapDbCartItemToCartItem } from '@/mappers/cartMapper';
import type { CartItem, Product, ProductVariant } from '@/lib/definitions';

type AddToCartServiceParams = {
  sessionId: string;
  productId: number;
  variantId: number | null;
  quantity: number;
  customPhotoUrl: string | null;
};

export const cartService = {
  async getCart(sessionId: string): Promise<CartItem[]> {
    const dbItems = await cartRepository.findBySessionId(sessionId);
    return dbItems.map(mapDbCartItemToCartItem);
  },

  async addToCart(params: AddToCartServiceParams): Promise<CartItem[]> {
    const { sessionId, productId, variantId, quantity, customPhotoUrl } = params;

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
      productId,
      variantId,
      quantity,
      unitPrice,
      customPhotoUrl,
    });

    return this.getCart(sessionId);
  },

  async updateQuantity(sessionId: string, itemId: number, quantity: number): Promise<CartItem[]> {
    if (quantity <= 0) {
      await cartRepository.removeItem(itemId);
    } else {
      await cartRepository.updateItemQuantity(itemId, quantity);
    }
    return this.getCart(sessionId);
  },

  async removeFromCart(sessionId: string, itemId: number): Promise<CartItem[]> {
    await cartRepository.removeItem(itemId);
    return this.getCart(sessionId);
  },

  async clearCart(sessionId: string): Promise<boolean> {
    return cartRepository.clearCart(sessionId);
  },
};
