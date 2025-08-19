
// src/services/productService.ts
import { productRepository } from '@/repositories/productRepository';
import { mapDbProductToProduct } from '@/mappers/productMapper';
import type { Product, DbProduct } from '@/lib/definitions';
import { allProducts } from '@/lib/data/product-data';

// Helper function to enrich a product with related data (this would be more complex in a real app)
async function enrichProduct(dbProduct: DbProduct): Promise<Product> {
  // In a real app, you'd fetch tags, occasions, images, etc. from their respective repositories here.
  // For this simulation, we'll find the full product from the mock data to get all its properties.
  const fullProduct = allProducts.find(p => p.id === dbProduct.id);
  const mappedProduct = mapDbProductToProduct(dbProduct);

  return {
    ...mappedProduct,
    category: fullProduct?.category || { id: dbProduct.category_id, name: 'Desconocida', slug: 'unknown', prefix: 'UNK', description: '', image_url: '' },
    image: fullProduct?.image || 'https://placehold.co/400x400.png', // Fallback image
    images: fullProduct?.images || [],
    tags: fullProduct?.tags || [],
    variants: fullProduct?.variants || [],
    occasions: fullProduct?.occasions || [],
  };
}


export const productService = {
  /**
   * Obtiene los productos recomendados para la página de inicio.
   * Ahora consulta la base de datos a través del repositorio.
   */
  async getRecommendedProducts(): Promise<Product[]> {
    const dbProducts = await productRepository.findRecommended(4);
    // Enrich each product with its full details (images, category object, etc.)
    const products = await Promise.all(dbProducts.map(p => enrichProduct(p)));
    return products;
  },

  /**
   * Obtiene todos los productos publicados con stock para el catálogo.
   * @returns Una promesa que resuelve a un array de Product.
   */
  async getPublishedProducts(): Promise<Product[]> {
    const dbProducts = await productRepository.findAllPublishedWithStock();
    const products = await Promise.all(dbProducts.map(p => enrichProduct(p)));
    return products;
  },

  /**
   * Obtiene los productos de una categoría específica.
   * @param categorySlug - El slug de la categoría.
   * @returns Una promesa que resuelve a un array de Product.
   */
  async getPublishedProductsByCategory(categorySlug: string): Promise<Product[]> {
    const dbProducts = await productRepository.findByCategorySlug(categorySlug);
    const products = await Promise.all(dbProducts.map(p => enrichProduct(p)));
    return products;
  },
};
