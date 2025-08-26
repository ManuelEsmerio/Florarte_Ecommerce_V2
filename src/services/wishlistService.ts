// src/services/wishlistService.ts
import { wishlistRepository } from '@/repositories/wishlistRepository';
import { userRepository } from '@/repositories/userRepository';
import { mapDbProductToProduct } from '@/mappers/productMapper';
import type { Product } from '@/lib/definitions';
import { dbWithAudit } from '@/lib/db';
import db from '@/lib/db';

type MappedProduct = ReturnType<typeof mapDbProductToProduct>;

type WishlistResponse = {
  wishlistItems: Product[];
  productIds: number[];
};

export const wishlistService = {

  async getWishlistByUserId(userId: number): Promise<WishlistResponse> {
    const dbProducts = await wishlistRepository.findByUserId(userId);
    // Para el wishlist, no necesitamos toda la info enriquecida, así que un mapeo simple es suficiente.
    const wishlistItems = dbProducts.map(p => ({
      ...mapDbProductToProduct(p),
      category: { id: p.category_id, name: '', slug: '', prefix: '', description: '', image_url: '' },
      image: getPublicUrlForPath((p as any).image_url), // Asumimos que el JOIN trae la imagen principal
    })) as Product[];
    
    const productIds = wishlistItems.map(item => item.id);
    return { wishlistItems, productIds };
  },
  
  async addProductToWishlist(userId: number, productId: number): Promise<void> {
    if (!productId) {
      throw new Error('El ID de producto es requerido.');
    }
    await dbWithAudit(userId, (conn) =>
      conn.query('CALL sp_Wishlist_Toggle(?, ?)', [userId, productId])
    );
  },

  async removeProductFromWishlist(userId: number, productId: number): Promise<void> {
     if (!productId) {
      throw new Error('El ID de producto es requerido.');
    }
    // El SP sp_Wishlist_Toggle maneja tanto añadir como quitar.
    await dbWithAudit(userId, (conn) =>
        conn.query('CALL sp_Wishlist_Toggle(?, ?)', [userId, productId])
    );
  }
};
