// src/services/wishlistService.ts
import { wishlistRepository } from '@/repositories/wishlistRepository';
import { userRepository } from '@/repositories/userRepository';
import { mapDbProductToProduct } from '@/mappers/productMapper';
import type { Product } from '@/lib/definitions';

// CORRECCIÓN CLAVE: El tipo Product del mapper es parcial.
// Usamos el tipo `ReturnType` para inferir automáticamente el tipo correcto.
type MappedProduct = ReturnType<typeof mapDbProductToProduct>;

// Definimos un tipo para la respuesta del servicio que usa el tipo correcto.
type WishlistResponse = {
  wishlistItems: MappedProduct[];
  productIds: number[];
};

export const wishlistService = {

  async getWishlistByFirebaseUid(uid: string): Promise<WishlistResponse> {
    const dbProducts = await wishlistRepository.findByFirebaseUid(uid);
    // Para simplificar, asumimos que los productos de la wishlist no necesitan el "enriquecimiento" completo
    // que se hace en el product service, ya que el card es más simple.
    const wishlistItems = dbProducts.map(mapDbProductToProduct);
    const productIds = wishlistItems.map(item => item.id);
    return { wishlistItems, productIds };
  },
  
  /**
   * Añade un producto a la lista de deseos de un usuario.
   */
  async addProductToWishlist(firebaseUid: string, productId: number): Promise<void> {
    const user = await userRepository.findByFirebaseUid(firebaseUid);
    if (!user) {
        throw new Error('Usuario no encontrado.');
    }
    if (!productId) {
      throw new Error('El ID de producto es requerido.');
    }
    await wishlistRepository.add(user.id, productId);
  },

  /**
   * Elimina un producto de la lista de deseos de un usuario.
   */
  async removeProductFromWishlist(firebaseUid: string, productId: number): Promise<void> {
    const user = await userRepository.findByFirebaseUid(firebaseUid);
    if (!user) {
        throw new Error('Usuario no encontrado.');
    }
    if (!productId) {
      throw new Error('El ID de producto es requerido.');
    }
    await wishlistRepository.remove(user.id, productId);
  }
};
