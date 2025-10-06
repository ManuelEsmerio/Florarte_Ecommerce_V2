// src/services/categoryService.ts
import { categoryRepository } from '../repositories/categoryRepository';
import type { ProductCategory } from '@/lib/definitions';
import { getPublicUrlForPath } from '@/utils/file-utils';
import { saveCategoryImage, deleteLocalFile } from './file.service';
import { dbWithAudit } from '@/lib/db';

export const categoryService = {
  /**
   * Obtiene todas las categorías para la página de inicio.
   * Modificado para devolver todas las categorías, no solo las principales.
   */
  async getHomePageCategories(): Promise<ProductCategory[]> {
    const dbCategories = await categoryRepository.findAll();
    return dbCategories.map(c => ({
        ...c,
        image_url: c.image_url ? getPublicUrlForPath(c.image_url) : '/placehold.webp',
        show_on_home: !!c.show_on_home,
    }));
  },

  /**
   * Obtiene todas las categorías.
   */
  async getAllCategories(): Promise<ProductCategory[]> {
    const dbCategories = await categoryRepository.findAll();
    return dbCategories.map(c => ({
        ...c,
        image_url: c.image_url ? getPublicUrlForPath(c.image_url) : '/placehold.webp',
        show_on_home: !!c.show_on_home,
    }));
  },
  
  /**
   * Crea una nueva categoría.
   */
  async createCategory(data: any, imageFile: File | null, creatorId: number): Promise<ProductCategory> {
    
    const existing = await categoryRepository.findByName(data.name);
    if(existing) throw new Error('Ya existe una categoría con este nombre.');
    
    const createParams = {
        name: data.name,
        description: data.description,
        parent_id: data.parent_id || null,
        image_url: null, // Se actualizará después si hay imagen
        show_on_home: data.show_on_home,
    };

    const { id: newId } = await dbWithAudit(creatorId, async conn => {
      return categoryRepository.create(conn, createParams);
    });

    if (!newId) {
      throw new Error('No se pudo crear la categoría.');
    }

    if (imageFile) {
        const imagePath = await saveCategoryImage(imageFile, newId);
        await dbWithAudit(creatorId, conn => 
            conn.query('UPDATE categories SET image_url = ? WHERE id = ?', [imagePath, newId])
        );
    }
    
    const newCategory = await categoryRepository.findById(newId);
    if(!newCategory) throw new Error('No se pudo obtener la categoría recién creada.');

    return {...newCategory, image_url: getPublicUrlForPath(newCategory.image_url), show_on_home: !!newCategory.show_on_home};
  },
  
  /**
   * Actualiza una categoría existente.
   */
  async updateCategory(id: number, data: any, imageFile: File | null, editorId: number): Promise<ProductCategory> {
    const existing = await categoryRepository.findById(id);
    if(!existing) throw new Error('Categoría no encontrada.');
    
    let imageUrl = existing.image_url;
     if (imageFile) {
        if (existing.image_url) {
            await deleteLocalFile(existing.image_url);
        }
        imageUrl = await saveCategoryImage(imageFile, id);
    }

    const { id: categoryId, ...updateData } = data;

    const updateParams = {
        name: updateData.name,
        description: updateData.description,
        parent_id: updateData.parent_id || null,
        image_url: imageUrl,
        show_on_home: updateData.show_on_home,
    };
    
    await dbWithAudit(editorId, async conn => {
        await categoryRepository.update(conn, id, updateParams);
    });
    
    const updatedCategory = await categoryRepository.findById(id);
    if(!updatedCategory) throw new Error('No se pudo actualizar la categoría.');

    return {...updatedCategory, image_url: getPublicUrlForPath(updatedCategory.image_url), show_on_home: !!updatedCategory.show_on_home};
  },
  
  async toggleCategoryShowOnHome(categoryId: number, showOnHome: boolean, editorId: number): Promise<void> {
    await dbWithAudit(editorId, conn => 
      categoryRepository.toggleShowOnHome(conn, categoryId, showOnHome)
    );
  },

  /**
   * Elimina una categoría.
   */
  async deleteCategory(id: number, deleterId: number): Promise<void> {
    const hasProducts = await categoryRepository.hasProducts(id);
    if(hasProducts) throw new Error('No se puede eliminar la categoría porque tiene productos asociados.');
    
    const hasSubcategories = await categoryRepository.hasSubcategories(id);
    if(hasSubcategories) throw new Error('No se puede eliminar la categoría porque tiene subcategorías asociadas.');
    
    const existing = await categoryRepository.findById(id);

    await dbWithAudit(deleterId, conn => 
        categoryRepository.delete(conn, id)
    );

    if (existing?.image_url) {
        await deleteLocalFile(existing.image_url);
    }
  }
};
