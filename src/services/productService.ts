// src/services/productService.ts
import { productRepository } from '@/repositories/productRepository';
import { mapDbProductToProduct } from '@/mappers/productMapper';
import type { Product, DbProduct } from '@/lib/definitions';
import { allProducts } from '@/lib/data/product-data';

// Helper function to enrich a product with related data
async function enrichProduct(dbProduct: DbProduct): Promise<Product> {
  const [variants, images, tags, occasions] = await Promise.all([
    productRepository.findVariantsByProductId(dbProduct.id),
    productRepository.findImagesByProductId(dbProduct.id),
    productRepository.findTagsByProductId(dbProduct.id),
    productRepository.findOccasionsByProductId(dbProduct.id),
  ]);
  
  const mappedProduct = mapDbProductToProduct(dbProduct);
  const primaryImage = images.find(img => img.is_primary) || images[0] || null;

  return {
    ...mappedProduct,
    category: allProducts.find(p => p.id === dbProduct.id)?.category || { id: dbProduct.category_id, name: 'Desconocida', slug: 'unknown', prefix: 'UNK', description: '', image_url: '' },
    image: primaryImage?.src || 'https://placehold.co/400x400.png',
    images: images,
    tags: tags.map(t => t.name),
    variants,
    occasions,
  };
}


export const productService = {
  /**
   * Obtiene los productos recomendados.
   */
  async getRecommendedProducts(limit: number = 4, excludeSlug?: string): Promise<Product[]> {
    const dbProducts = await productRepository.findRecommended(limit, excludeSlug);
    return Promise.all(dbProducts.map(p => enrichProduct(p)));
  },

  /**
   * Obtiene todos los productos publicados con stock para el catálogo.
   */
  async getPublishedProducts(): Promise<Product[]> {
    const dbProducts = await productRepository.findAllPublishedWithStock();
    return Promise.all(dbProducts.map(p => enrichProduct(p)));
  },

  /**
   * Obtiene los productos de una categoría específica.
   */
  async getPublishedProductsByCategory(categorySlug: string): Promise<Product[]> {
    const dbProducts = await productRepository.findByCategorySlug(categorySlug);
    return Promise.all(dbProducts.map(p => enrichProduct(p)));
  },
  
  /**
   * Obtiene todos los detalles de un producto por su slug.
   */
  async getCompleteProductDetailsBySlug(slug: string): Promise<Product | null> {
    const dbProduct = await productRepository.findBySlug(slug);
    if (!dbProduct) {
      return null;
    }
    return enrichProduct(dbProduct);
  },

  /**
   * Obtiene todos los productos de la categoría 'complemento' y sus subcategorías.
   */
  async getComplementProducts(): Promise<Product[]> {
    const dbProducts = await productRepository.findComplements();
    return Promise.all(dbProducts.map(p => enrichProduct(p)));
  },
};
