
import db from '../db';

interface CartItem {
  id: number;
  quantity: number;
}

export const cartService = {
  /**
   * Calculates the total amount of a cart by fetching product prices from the database.
   * This is a crucial security step to prevent price manipulation from the client-side.
   * @param cartItems - An array of cart items with product IDs and quantities.
   * @returns The total calculated amount for payment processing (e.g., in cents for Stripe).
   */
  calculateCartTotal: async (cartItems: CartItem[]): Promise<number> => {
    if (!cartItems || cartItems.length === 0) {
      return 0;
    }

    const productIds = cartItems.map(item => item.id);
    
    const query = `
      SELECT id, price, sale_price 
      FROM products 
      WHERE id IN (?)
    `;
    
    const [products] = await db.query(query, [productIds]);
    
    const productMap = new Map((products as any[]).map(p => [p.id, { price: p.price, sale_price: p.sale_price }]));
    
    let total = 0;
    for (const item of cartItems) {
      const product = productMap.get(item.id);
      if (product) {
        const priceToUse = product.sale_price || product.price;
        total += priceToUse * item.quantity;
      }
    }
    
    // Stripe expects the amount in the smallest currency unit (e.g., cents).
    // Round to avoid floating point issues and convert to cents.
    return Math.round(total * 100);
  },
};
