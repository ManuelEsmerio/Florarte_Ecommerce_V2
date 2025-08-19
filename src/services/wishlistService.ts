import { wishlistRepository } from '@/repositories/wishlistRepository';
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
    const wishlistItems = dbProducts.map(mapDbProductToProduct);
    const productIds = wishlistItems.map(item => item.id);
    return { wishlistItems, productIds };
  },
  /**
   * Obtiene la lista de deseos completa de un usuario.
   */
  async getWishlist(userId: number): Promise<WishlistResponse> {
    // 1. Obtiene los productos "crudos" de la BD.
    const dbProducts = await wishlistRepository.findByUserId(userId);

    // 2. Mapea los productos. 'wishlistItems' ahora es de tipo MappedProduct[].
    const wishlistItems = dbProducts.map(mapDbProductToProduct);
    
    // 3. Extrae los IDs.
    const productIds = wishlistItems.map(item => item.id);

    // Ahora los tipos coinciden y el error desaparece.
    return { wishlistItems, productIds };
  },

  /**
   * Añade un producto a la lista de deseos de un usuario.
   */
  async addProductToWishlist(userId: number, productId: number): Promise<void> {
    if (!userId || !productId) {
      throw new Error('El ID de usuario y el ID de producto son requeridos.');
    }
    await wishlistRepository.add(userId, productId);
  },

  /**
   * Elimina un producto de la lista de deseos de un usuario.
   */
  async removeProductFromWishlist(userId: number, productId: number): Promise<void> {
    if (!userId || !productId) {
      throw new Error('El ID de usuario y el ID de producto son requeridos.');
    }
    await wishlistRepository.remove(userId, productId);
  }
};
