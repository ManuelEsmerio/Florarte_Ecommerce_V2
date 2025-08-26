// src/services/wishlistService.ts
import { wishlistRepository } from '@/repositories/wishlistRepository';
import { userRepository } from '@/repositories/userRepository';
import { mapDbProductToProduct } from '@/mappers/productMapper';
import type { Product } from '@/lib/definitions';
import { dbWithAudit } from '@/lib/db';

type MappedProduct = ReturnType<typeof mapDbProductToProduct>;

type WishlistResponse = {
  wishlistItems: MappedProduct[];
  productIds: number[];
};

export const wishlistService = {

  async getWishlistByUserId(userId: number): Promise<WishlistResponse> {
    const dbProducts = await wishlistRepository.findByUserId(userId);
    const wishlistItems = dbProducts.map(mapDbProductToProduct);
    const productIds = wishlistItems.map(item => item.id);
    return { wishlistItems, productIds };
  },
  
  async addProductToWishlist(userId: number, productId: number): Promise<void> {
    if (!productId) {
      throw new Error('El ID de producto es requerido.');
    }
    await dbWithAudit(userId, (conn) =>
      wishlistRepository.add(conn, userId, productId)
    );
  },

  async removeProductFromWishlist(userId: number, productId: number): Promise<void> {
    if (!productId) {
      throw new Error('El ID de producto es requerido.');
    }
    await dbWithAudit(userId, (conn) =>
        wishlistRepository.remove(conn, userId, productId)
    );
  }
};
