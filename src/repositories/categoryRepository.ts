// src/repositories/categoryRepository.ts
import { productCategories } from '@/lib/data/categories-data';
import { allProducts } from '@/lib/data/product-data';
import type { ProductCategory as DbCategory } from '@/lib/definitions';
import slugify from 'slugify';

// Repositorio Mock para gestionar categorías en memoria
export const categoryRepository = {
  async findAll(): Promise<DbCategory[]> {
    return Promise.resolve(productCategories.filter(c => !c.is_deleted));
  },
  
  async findById(id: number): Promise<DbCategory | null> {
    const category = productCategories.find(c => c.id === id && !c.is_deleted);
    return Promise.resolve(category || null);
  },
  
  async findBySlug(slug: string): Promise<DbCategory | null> {
    const category = productCategories.find(c => c.slug === slug && !c.is_deleted);
    return Promise.resolve(category || null);
  },

  async findByName(name: string): Promise<DbCategory | null> {
    const category = productCategories.find(c => c.name.toLowerCase() === name.toLowerCase() && !c.is_deleted);
    return Promise.resolve(category || null);
  },

  async findSubcategories(parentId: number): Promise<DbCategory[]> {
    const subcategories = productCategories.filter(c => c.parent_id === parentId && !c.is_deleted);
    return Promise.resolve(subcategories);
  },
  
  async create(data: any): Promise<DbCategory> {
    const newId = Math.max(0, ...productCategories.map(c => c.id)) + 1;
    const slug = slugify(data.name, { lower: true, strict: true });
    
    const newCategory: DbCategory = {
      id: newId,
      name: data.name,
      slug: slug,
      prefix: data.name.substring(0, 3).toUpperCase(),
      description: data.description,
      parent_id: data.parent_id || null,
      image_url: data.image_url || '/placehold.webp',
      show_on_home: data.show_on_home || false,
    };
    
    // Simula la inserción en la base de datos
    productCategories.push(newCategory);
    
    return Promise.resolve(newCategory);
  },
  
  async update(id: number, data: any): Promise<DbCategory | null> {
    const index = productCategories.findIndex(c => c.id === id);
    if (index === -1) return Promise.resolve(null);
    
    const slug = slugify(data.name, { lower: true, strict: true });

    productCategories[index] = {
      ...productCategories[index],
      ...data,
      slug: slug,
    };
    
    return Promise.resolve(productCategories[index]);
  },

  async toggleShowOnHome(id: number, showOnHome: boolean): Promise<DbCategory | null> {
    const index = productCategories.findIndex(c => c.id === id);
    if (index === -1) return Promise.resolve(null);
    productCategories[index].show_on_home = showOnHome;
    return Promise.resolve(productCategories[index]);
  },
  
  async delete(id: number): Promise<boolean> {
    const index = productCategories.findIndex(c => c.id === id);
    if (index === -1) return Promise.resolve(false);
    
    // Soft delete
    productCategories[index].is_deleted = true;
    (productCategories[index] as any).deleted_at = new Date().toISOString();
    
    return Promise.resolve(true);
  },
  
  async hasProducts(id: number): Promise<boolean> {
    const has = allProducts.some(p => p.category.id === id && !p.is_deleted);
    return Promise.resolve(has);
  },
  
  async hasSubcategories(id: number): Promise<boolean> {
      const has = productCategories.some(c => c.parent_id === id && !c.is_deleted);
      return Promise.resolve(has);
  }
};
