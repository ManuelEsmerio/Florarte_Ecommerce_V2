// src/repositories/productRepository.ts
import type { DbProduct, ProductStatus, ProductVariant, Occasion, Tag, Product, ProductCategory } from '@/lib/definitions';
import { allProducts } from '@/lib/data/product-data';

// Mock de dbWithAudit ya que no hay transacciones reales
const dbWithAudit = async <T>(userId: number, fn: () => Promise<T>): Promise<T> => fn();

type TagRow = { id: number; name: string; product_id: number };
type ImageRow = { id: number; src: string; alt: string; is_primary: boolean, product_id: number };
type VariantImageRow = { id: number; src: string; alt: string; is_primary: boolean, variant_id: number };
type OccasionRow = Occasion & { product_id: number };
type VariantRow = ProductVariant & { product_id: number };

export interface UpsertResult {
  id: number;
  code: string;
  slug: string;
  result: string;
  message: string;
}

export const productRepository = {
  async findAllForAdmin(): Promise<Product[]> {
    // Devuelve todos los productos, incluyendo los borrados lógicamente.
    return Promise.resolve([...allProducts]);
  },

  async findAllPublished(limit?: number, offset?: number): Promise<Product[]> {
    const published = allProducts.filter(p => p.status === 'publicado' && !p.is_deleted);
    if (limit !== undefined && offset !== undefined) {
      return Promise.resolve(published.slice(offset, offset + limit));
    }
    return Promise.resolve(published);
  },

  async countAllPublished(): Promise<number> {
    const count = allProducts.filter(p => p.status === 'publicado' && !p.is_deleted).length;
    return Promise.resolve(count);
  },
  
  async findRecommended(limit: number = 4, excludeSlug?: string): Promise<Product[]> {
    const recommended = allProducts
      .filter(p => 
        p.tags?.some(t => t.name === 'Más Vendido') && 
        p.status === 'publicado' && 
        !p.is_deleted &&
        p.slug !== excludeSlug
      )
      .slice(0, limit);
    return Promise.resolve(recommended);
  },

  async findRelated(categoryId: number, excludeProductId: number, limit: number = 6): Promise<Product[]> {
    const related = allProducts
      .filter(p => 
        p.category.id === categoryId &&
        p.id !== excludeProductId &&
        p.status === 'publicado' &&
        !p.is_deleted
      )
      .slice(0, limit); // Simula el ORDER BY RAND() tomando los primeros que encuentra
    return Promise.resolve(related);
  },

  async findById(id: number): Promise<Product | null> {
    const product = allProducts.find(p => p.id === id && !p.is_deleted);
    return Promise.resolve(product || null);
  },

  async findBySlug(slug: string): Promise<Product | null> {
    const product = allProducts.find(p => p.slug === slug && !p.is_deleted);
    return Promise.resolve(product || null);
  },
  
  async findVariantsByProductIds(productIds: number[]): Promise<VariantRow[]> {
    const variants = allProducts
      .filter(p => productIds.includes(p.id))
      .flatMap(p => p.variants || [])
      .map(v => ({...v, product_id: v.product_id!}));
    return Promise.resolve(variants);
  },
  
  async findImagesByProductIds(productIds: number[]): Promise<ImageRow[]> {
     const images = allProducts
      .filter(p => productIds.includes(p.id))
      .flatMap(p => (p.images || []).map(img => ({ ...img, product_id: p.id })));
    return Promise.resolve(images);
  },

  async findImagesForVariantIds(variantIds: number[]): Promise<VariantImageRow[]> {
    const images: VariantImageRow[] = [];
    allProducts.forEach(p => {
      p.variants?.forEach(v => {
        if (variantIds.includes(v.id) && v.images) {
          v.images.forEach(img => {
            images.push({ ...img, variant_id: v.id });
          })
        }
      })
    });
    return Promise.resolve(images);
  },

  async findTagsByProductIds(productIds: number[]): Promise<TagRow[]> {
    const tags = allProducts
      .filter(p => productIds.includes(p.id))
      .flatMap(p => (p.tags || []).map(tag => ({ ...tag, product_id: p.id })));
    return Promise.resolve(tags);
  },
  
  async findOccasionsByProductIds(productIds: number[]): Promise<OccasionRow[]> {
    const occasions = allProducts
      .filter(p => productIds.includes(p.id))
      .flatMap(p => (p.occasions || []).map(occ => ({ ...occ, product_id: p.id })));
    return Promise.resolve(occasions);
  },
  
  async findByCategorySlug(categorySlug: string): Promise<Product[]> {
    const products = allProducts.filter(p => 
      p.category.slug === categorySlug &&
      p.status === 'publicado' &&
      !p.is_deleted
    );
    return Promise.resolve(products);
  },
  
  async findComplements(mainProduct?: Product): Promise<Product[]> {
    const complements = allProducts.filter(p => p.category.slug === 'complementos' || p.category.parent_id === 5);
    return Promise.resolve(complements);
  },
  
  async findProductsByIds(productIds: number[]): Promise<Product[]> {
    if (productIds.length === 0) return [];
    const products = allProducts.filter(p => productIds.includes(p.id) && !p.is_deleted && p.status === 'publicado');
    return Promise.resolve(products);
  },
  
  async saveFull(productData: any): Promise<UpsertResult> {
    // Esta función es compleja y simularía una transacción de BD.
    // Para la demo, simplemente creamos o actualizamos en el array.
    const isEditing = !!productData.id;
    if (isEditing) {
      const index = allProducts.findIndex(p => p.id === productData.id);
      if (index > -1) {
        allProducts[index] = { ...allProducts[index], ...productData };
        return { id: productData.id, code: productData.code, slug: productData.slug, result: '1', message: 'Producto actualizado' };
      }
    }
    const newId = Math.max(...allProducts.map(p => p.id)) + 1;
    const newProduct = { ...productData, id: newId };
    allProducts.push(newProduct);
    return { id: newId, code: newProduct.code, slug: newProduct.slug, result: '1', message: 'Producto creado' };
  },

  async updateStatus(slug: string, status: ProductStatus): Promise<boolean> {
    const index = allProducts.findIndex(p => p.slug === slug);
    if (index > -1) {
      allProducts[index].status = status;
      return true;
    }
    return false;
  },

  async softDelete(productId: number): Promise<boolean> {
    const index = allProducts.findIndex(p => p.id === productId);
    if (index > -1) {
      allProducts[index].is_deleted = true;
      allProducts[index].status = 'oculto';
      return true;
    }
    return false;
  },
  
  async bulkSoftDelete(productIds: number[]): Promise<number> {
    let count = 0;
    productIds.forEach(id => {
      const index = allProducts.findIndex(p => p.id === id);
      if (index > -1) {
        allProducts[index].is_deleted = true;
        allProducts[index].status = 'oculto';
        count++;
      }
    });
    return count;
  },
  
  async bulkUpdateStatus(slugs: string[], status: ProductStatus): Promise<number> {
    let count = 0;
    slugs.forEach(slug => {
      const index = allProducts.findIndex(p => p.slug === slug);
      if (index > -1) {
        allProducts[index].status = status;
        count++;
      }
    });
    return count;
  },
};
