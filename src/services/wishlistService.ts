// src/services/wishlistService.ts
import { wishlistRepository } from '@/repositories/wishlistRepository';
import { userRepository } from '@/repositories/userRepository';
import { productService } from '@/services/productService'; // Importar productService
import type { Product } from '@/lib/definitions';
import { dbWithAudit } from '@/lib/db';

type WishlistResponse = {
  wishlistItems: Product[];
  productIds: number[];
};

export const wishlistService = {

  async getWishlistByUserId(userId: number): Promise<WishlistResponse> {
    const dbProducts = await wishlistRepository.findByUserId(userId);
    if (dbProducts.length === 0) {
      return { wishlistItems: [], productIds: [] };
    }
    
    // Usar el servicio de productos para enriquecer los datos en lote
    const wishlistItems = await productService.getAdminProductList().then(data => 
        data.products.filter(p => dbProducts.some(dp => dp.id === p.id))
    );
    
    const productIds = wishlistItems.map(item => item.id);
    return { wishlistItems, productIds };
  },
  
  async toggleWishlist(userId: number, productId: number): Promise<void> {
    if (!productId) {
      throw new Error('El ID de producto es requerido.');
    }
    await dbWithAudit(userId, (conn) =>
      wishlistRepository.toggle(conn, userId, productId)
    );
  },
};
