
// src/services/cartService.ts
import { cartRepository } from '@/repositories/cartRepository';
import { mapDbCartItemToCartItem } from '@/mappers/cartMapper';
import type { CartItem, Product } from '@/lib/definitions';
import { z } from 'zod';

const upsertParamsSchema = z.object({
  sessionId: z.string().min(1),
  userId: z.number().nullable(),
  mode: z.enum(['add', 'set']),
  productId: z.number().positive(),
  variantId: z.number().positive().nullable(),
  quantity: z.number().int(),
  customPhotoId: z.number().nullable().optional(),
  customPhotoUrl: z.string().nullable().optional(),
});

const getContentsParamsSchema = z.object({
  userId: z.number().nullable(),
  sessionId: z.string(),
});

export const cartService = {
  /**
   * Valida y llama al repositorio para hacer un upsert de un ítem en el carrito.
   */
  async upsertItem(params: z.infer<typeof upsertParamsSchema>) {
    const validatedParams = upsertParamsSchema.parse(params);
    return await cartRepository.upsertItem(validatedParams);
  },

  /**
   * Obtiene el contenido del carrito y lo mapea al formato de la aplicación.
   */
  async getCartContents(params: { userId: number | null, sessionId: string }) {
    const validatedParams = getContentsParamsSchema.parse(params);
    const { items: dbItems, totals } = await cartRepository.getContents(validatedParams);
    
    const cartItems = dbItems.map(mapDbCartItemToCartItem);
    
    return { items: cartItems, ...totals };
  },

  /**
   * Sincroniza el carrito de un invitado con el de un usuario y devuelve el contenido.
   */
  async syncGuestCartToUser(userId: number, sessionId: string) {
    if (!sessionId) {
      // Si no hay sessionId, simplemente obtenemos el carrito del usuario
      return this.getCartContents({ userId, sessionId });
    }
    
    const { items: dbItems, totals } = await cartRepository.syncAndGet(userId, sessionId);
    const cartItems = dbItems.map(mapDbCartItemToCartItem);
    
    return { items: cartItems, ...totals };
  }
};
