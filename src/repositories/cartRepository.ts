
// src/repositories/cartRepository.ts
import { allProducts } from '@/lib/data/product-data';

// Mapa en memoria para persistir carritos durante la sesión del servidor
const mockCarts = new Map<string, any[]>();
const mockCoupons = new Map<string, any>();

export const cartRepository = {
  async getContents({ userId, sessionId }: { userId: number | null, sessionId: string | null }) {
    const key = userId ? `u_${userId}` : `s_${sessionId}`;
    if (!key) return { items: [], totals: { totalItems: 0, subtotal: 0 }, coupon: null };

    const items = mockCarts.get(key) || [];
    const subtotal = items.reduce((acc, it) => acc + (it.unit_price * it.quantity), 0);
    
    return {
      items: items.map(it => {
        const product = allProducts.find(p => p.id === it.product_id);
        return {
          ...it,
          product_name: product?.name || 'Producto',
          product_slug: product?.slug,
          product_image: product?.image,
          category_name: product?.category.name,
          category_slug: product?.category.slug,
        };
      }),
      totals: {
        totalItems: items.reduce((acc, it) => acc + it.quantity, 0),
        subtotal: subtotal,
      },
      coupon: mockCoupons.get(key) || null,
    };
  },

  async findItem(params: any) {
    const { userId, sessionId, productId, variantId } = params;
    const key = userId ? `u_${userId}` : `s_${sessionId}`;
    const cart = mockCarts.get(key) || [];
    return cart.find(it => it.product_id === productId && it.variant_id === variantId) || null;
  },

  async createItem(itemData: any) {
    const key = itemData.user_id ? `u_${itemData.user_id}` : `s_${itemData.session_id}`;
    const cart = mockCarts.get(key) || [];
    const newId = Date.now();
    cart.push({ ...itemData, id: newId });
    mockCarts.set(key, cart);
    return newId;
  },

  async updateItemQuantity(cartItemId: number, newQuantity: number) {
    for (const [key, cart] of mockCarts.entries()) {
      const item = cart.find(it => it.id === cartItemId);
      if (item) {
        item.quantity = newQuantity;
        return true;
      }
    }
    return false;
  },

  async deleteItem(cartItemId: number) {
    for (const [key, cart] of mockCarts.entries()) {
      const index = cart.findIndex(it => it.id === cartItemId);
      if (index > -1) {
        cart.splice(index, 1);
        return true;
      }
    }
    return false;
  },

  async clearCart({ userId, sessionId }: { userId: number | null, sessionId: string | null }) {
    const key = userId ? `u_${userId}` : `s_${sessionId}`;
    mockCarts.set(key || '', []);
    mockCoupons.delete(key || '');
    return true;
  },

  async revalidateCoupons() {}, // Mock

  async assignToUser(sessionId: string, userId: number) {
    const guestKey = `s_${sessionId}`;
    const userKey = `u_${userId}`;
    const guestCart = mockCarts.get(guestKey) || [];
    const userCart = mockCarts.get(userKey) || [];
    
    mockCarts.set(userKey, [...userCart, ...guestCart]);
    mockCarts.delete(guestKey);
    return guestCart.length;
  }
};
