// src/services/categoryService.ts
import { categoryRepository } from '@/repositories/categoryRepository';
import type { ProductCategory } from '@/lib/definitions';
import { saveCategoryImage, getPublicUrlForPath } from '@/utils/file-utils';
import { dbWithAudit } from '@/lib/db';

export const categoryService = {
  /**
   * Obtiene las categorías que se mostrarán en la página de inicio.
   */
  async getHomePageCategories(): Promise<ProductCategory[]> {
    const dbCategories = await categoryRepository.findMainCategories();
    return dbCategories.map(c => ({
        ...c,
        image_url: getPublicUrlForPath(c.image_url)
    }));
  },

  /**
   * Obtiene todas las categorías.
   */
  async getAllCategories(): Promise<ProductCategory[]> {
    const dbCategories = await categoryRepository.findAll();
    return dbCategories.map(c => ({
        ...c,
        image_url: getPublicUrlForPath(c.image_url)
    }));
  },
  
  /**
   * Crea una nueva categoría.
   */
  async createCategory(data: any, imageFile: File | null, creatorId: number): Promise<ProductCategory> {
    
    const existing = await categoryRepository.findByName(data.name);
    if(existing) throw new Error('Ya existe una categoría con este nombre.');
    
    let imageUrl = data.image_url || 'https://placehold.co/400x300.png';
    if (imageFile) {
        imageUrl = await saveCategoryImage(imageFile, 0); // Placeholder ID
    }

    const dataToCreate = {
        name: data.name,
        description: data.description,
        image_url: imageUrl,
        parent_id: data.parent_id || null
    };

    const newId = await dbWithAudit(creatorId, conn => 
        categoryRepository.create(conn, dataToCreate)
    );
    
    if (imageFile && imageUrl.includes('/0/')) {
        const finalImageUrl = await saveCategoryImage(imageFile, newId);
        await dbWithAudit(creatorId, conn => 
            conn.query('UPDATE categories SET image_url = ? WHERE id = ?', [finalImageUrl, newId])
        );
    }
    
    const newCategory = await categoryRepository.findById(newId);
    if(!newCategory) throw new Error('No se pudo crear la categoría.');

    return {...newCategory, image_url: getPublicUrlForPath(newCategory.image_url)};
  },
  
  /**
   * Actualiza una categoría existente.
   */
  async updateCategory(id: number, data: any, imageFile: File | null, editorId: number): Promise<ProductCategory> {
    const existing = await categoryRepository.findById(id);
    if(!existing) throw new Error('Categoría no encontrada.');
    
    let imageUrl = data.image_url;
    if (imageFile) {
        imageUrl = await saveCategoryImage(imageFile, id);
    }
    
    const dataToUpdate = {
        name: data.name,
        description: data.description,
        image_url: imageUrl,
        parent_id: data.parent_id || null
    };
    
    await dbWithAudit(editorId, conn => 
        categoryRepository.update(conn, id, dataToUpdate)
    );
    const updatedCategory = await categoryRepository.findById(id);
    if(!updatedCategory) throw new Error('No se pudo actualizar la categoría.');

    return {...updatedCategory, image_url: getPublicUrlForPath(updatedCategory.image_url)};
  },
  
  /**
   * Elimina una categoría.
   */
  async deleteCategory(id: number, deleterId: number): Promise<void> {
    const hasProducts = await categoryRepository.hasProducts(id);
    if(hasProducts) throw new Error('No se puede eliminar la categoría porque tiene productos asociados.');
    
    const hasSubcategories = await categoryRepository.hasSubcategories(id);
    if(hasSubcategories) throw new Error('No se puede eliminar la categoría porque tiene subcategorías asociadas.');

    await dbWithAudit(deleterId, conn => 
        categoryRepository.delete(conn, id)
    );
  }
};
