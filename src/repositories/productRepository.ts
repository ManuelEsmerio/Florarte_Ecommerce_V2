
// src/repositories/productRepository.ts
import type { Product, ProductStatus } from '@/lib/definitions';
import { allProducts } from '@/lib/data/product-data';
import { productCategories } from '@/lib/data/categories-data';

export const productRepository = {
  async findAllForAdmin(): Promise<Product[]> {
    return [...allProducts];
  },

  async findAllPublished(limit?: number, offset?: number): Promise<Product[]> {
    const published = allProducts.filter(p => p.status === 'publicado' && !p.is_deleted);
    if (limit !== undefined && offset !== undefined) {
      return published.slice(offset, offset + limit);
    }
    return published;
  },

  async countAllPublished(): Promise<number> {
    return allProducts.filter(p => p.status === 'publicado' && !p.is_deleted).length;
  },
  
  async findRecommended(limit: number = 8, excludeSlug?: string): Promise<Product[]> {
    return allProducts
      .filter(p => p.status === 'publicado' && !p.is_deleted && p.slug !== excludeSlug)
      .slice(0, limit);
  },

  async findRelated(categoryId: number, excludeProductId: number, limit: number = 6): Promise<Product[]> {
    return allProducts
      .filter(p => p.category.id === categoryId && p.id !== excludeProductId && p.status === 'publicado')
      .slice(0, limit);
  },

  async findById(id: number): Promise<Product | null> {
    return allProducts.find(p => p.id === id && !p.is_deleted) || null;
  },

  async findBySlug(slug: string): Promise<Product | null> {
    return allProducts.find(p => p.slug === slug && !p.is_deleted) || null;
  },
  
  async findByCategorySlug(categorySlug: string): Promise<Product[]> {
    const category = productCategories.find(c => c.slug === categorySlug);
    if (!category) return [];

    // Obtenemos todos los IDs de subcategorías si es una categoría padre
    const subcategoryIds = productCategories
        .filter(c => c.parent_id === category.id)
        .map(c => c.id);
    
    const targetCategoryIds = [category.id, ...subcategoryIds];

    return allProducts.filter(p => 
        targetCategoryIds.includes(p.category.id) && 
        p.status === 'publicado' &&
        !p.is_deleted
    );
  },
  
  async findComplements(): Promise<Product[]> {
    return allProducts.filter(p => 
        (p.category.slug === 'complementos' || p.category.parent_id === 5) &&
        p.status === 'publicado' &&
        !p.is_deleted
    );
  },
  
  async findProductsByIds(productIds: number[]): Promise<Product[]> {
    return allProducts.filter(p => productIds.includes(p.id) && !p.is_deleted);
  },
  
  async saveFull(productData: any): Promise<any> {
    const isEditing = !!productData.id;
    if (isEditing) {
      const index = allProducts.findIndex(p => p.id === productData.id);
      if (index > -1) {
        allProducts[index] = { ...allProducts[index], ...productData, updated_at: new Date().toISOString() };
        return { id: productData.id, result: '1' };
      }
    }
    const newId = Math.max(...allProducts.map(p => p.id)) + 1;
    const newProduct = { ...productData, id: newId, created_at: new Date().toISOString() };
    allProducts.push(newProduct);
    return { id: newId, result: '1' };
  },

  async updateStatus(slug: string, status: ProductStatus): Promise<boolean> {
    const product = allProducts.find(p => p.slug === slug);
    if (product) {
      product.status = status;
      return true;
    }
    return false;
  },

  async softDelete(productId: number): Promise<boolean> {
    const product = allProducts.find(p => p.id === productId);
    if (product) {
      product.is_deleted = true;
      return true;
    }
    return false;
  }
};
