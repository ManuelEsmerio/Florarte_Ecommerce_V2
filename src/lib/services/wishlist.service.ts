
import db from '../db';
import type { Product } from '../product-data';

const PLACEHOLDER_IMAGE = 'https://placehold.co/400x400.png';

export const wishlistService = {
  getWishlistByUserId: async (userId: number): Promise<Product[]> => {
    const query = `
      SELECT 
        p.id, p.name, p.slug, p.price, p.sale_price, p.stock, p.status,
        (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) as image,
        c.slug as category_slug
      FROM wishlist w
      JOIN products p ON w.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      WHERE w.user_id = ? AND p.is_deleted = 0 AND p.status = 'publicado'
      ORDER BY w.created_at DESC
    `;
    const [rows] = await db.query(query, [userId]);
    return (rows as any[]).map(row => ({
      ...row,
      image: row.image || PLACEHOLDER_IMAGE,
      category: { id: 0, name: '', slug: row.category_slug }, // Simplified category object
      tags: [], // Tags are not essential for the wishlist view for now
      hint: '',
    })) as Product[];
  },

  addProductToWishlist: async (userId: number, productId: number): Promise<boolean> => {
    try {
        await db.query('CALL AddProductToWishlist(?, ?)', [userId, productId]);
        return true;
    } catch (error) {
        // Handle potential duplicate entry errors gracefully if procedure doesn't
        if (error instanceof Error && (error as any).code === 'ER_DUP_ENTRY') {
            console.log(`Product ${productId} already in wishlist for user ${userId}.`);
            return true; // It's already there, so the state is correct.
        }
        console.error("Error adding to wishlist:", error);
        return false;
    }
  },

  removeProductFromWishlist: async (userId: number, productId: number): Promise<boolean> => {
     try {
        await db.query('CALL RemoveProductFromWishlist(?, ?)', [userId, productId]);
        return true;
    } catch (error) {
        console.error("Error removing from wishlist:", error);
        return false;
    }
  },

  isProductInWishlist: async (userId: number, productId: number): Promise<boolean> => {
    const [rows] = await db.query('SELECT 1 FROM wishlist WHERE user_id = ? AND product_id = ?', [userId, productId]);
    return (rows as any[]).length > 0;
  }
};
