
// src/services/categoryService.ts
import { categoryRepository } from '@/repositories/categoryRepository';
import type { ProductCategory } from '@/lib/definitions';
import { getPublicUrlForPath } from '@/utils/file-utils';
import { saveCategoryImage } from './file.service';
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
        image_url: c.image_url ? getPublicUrlForPath(c.image_url) : 'https://placehold.co/400x300.png',
    }));
  },

  /**
   * Obtiene todas las categorías.
   */
  async getAllCategories(): Promise<ProductCategory[]> {
    const dbCategories = await categoryRepository.findAll();
    return dbCategories.map(c => ({
        ...c,
        image_url: c.image_url ? getPublicUrlForPath(c.image_url) : 'https://placehold.co/400x300.png',
    }));
  },
  
  /**
   * Crea una nueva categoría.
   */
  async createCategory(data: any, imageFile: File | null, creatorId: number): Promise<ProductCategory> {
    
    const existing = await categoryRepository.findByName(data.name);
    if(existing) throw new Error('Ya existe una categoría con este nombre.');
    
    let imageUrl: string | null = data.image_url || null;

    const newId = await dbWithAudit(creatorId, async conn => {
      // El SP ahora se llama desde aquí
      const [results] = await conn.query('CALL sp_Category_Create(?, ?, ?, ?, ?, @new_id)', [
        data.parent_id || null,
        data.name,
        null, // slug_opt, se genera en el SP
        data.description,
        null // Se inserta null primero para la URL de la imagen
      ]);
      const [[{ p_out_id }]] = await conn.query('SELECT @new_id as p_out_id');
      return p_out_id as number;
    });

    if (!newId) {
      throw new Error('No se pudo crear la categoría.');
    }

    if (imageFile) {
        imageUrl = await saveCategoryImage(imageFile, newId);
        await dbWithAudit(creatorId, conn => 
            conn.query('UPDATE categories SET image_url = ? WHERE id = ?', [imageUrl, newId])
        );
    }
    
    const newCategory = await categoryRepository.findById(newId);
    if(!newCategory) throw new Error('No se pudo obtener la categoría recién creada.');

    return {...newCategory, image_url: getPublicUrlForPath(newCategory.image_url)};
  },
  
  /**
   * Actualiza una categoría existente.
   */
  async updateCategory(id: number, data: any, imageFile: File | null, editorId: number): Promise<ProductCategory> {
    const existing = await categoryRepository.findById(id);
    if(!existing) throw new Error('Categoría no encontrada.');
    
    let imageUrl = existing.image_url; // Default to existing
     if (imageFile) {
        imageUrl = await saveCategoryImage(imageFile, id);
    }
    
    const dataToUpdate = {
        name: data.name,
        description: data.description,
        image_url: imageUrl,
        parent_id: data.parent_id || null
    };
    
    await dbWithAudit(editorId, async conn => {
      await conn.query('CALL sp_Category_Update(?, ?, ?, ?, ?, ?)', [
        id,
        data.parent_id || null,
        data.name,
        '', // slug_opt, se regenera desde el nombre
        data.description,
        imageUrl, // Pasamos la URL procesada
      ]);
    });
    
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
