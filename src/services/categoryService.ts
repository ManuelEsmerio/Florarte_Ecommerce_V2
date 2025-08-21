
// src/services/categoryService.ts
import { categoryRepository } from '@/repositories/categoryRepository';
import type { ProductCategory } from '@/lib/definitions';
import { saveCategoryImage, getPublicUrlForPath } from '@/utils/file-utils';
import slugify from 'slugify';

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
  async createCategory(data: any, imageFile: File | null): Promise<ProductCategory> {
    const slug = slugify(data.name, { lower: true, strict: true });
    
    const existing = await categoryRepository.findBySlug(slug);
    if(existing) throw new Error('Ya existe una categoría con este nombre/slug.');
    
    // Primero, creamos la categoría sin imagen para obtener el ID.
    const dataToCreate = {
        name: data.name,
        description: data.description,
        image_url: 'https://placehold.co/400x300.png', // URL temporal
        parent_id: data.parent_id || null
    };

    const newId = await categoryRepository.create(dataToCreate);
    
    let finalImageUrl = dataToCreate.image_url;
    // Si hay archivo de imagen, ahora lo guardamos con el ID correcto.
    if (imageFile) {
        finalImageUrl = await saveCategoryImage(imageFile, newId);
        // Actualizamos el registro de la categoría con la URL de la imagen.
        await categoryRepository.update(newId, { image_url: finalImageUrl });
    }

    const newCategory = await categoryRepository.findById(newId);
    if(!newCategory) throw new Error('No se pudo crear la categoría.');

    return {...newCategory, image_url: getPublicUrlForPath(newCategory.image_url)};
  },
  
  /**
   * Actualiza una categoría existente.
   */
  async updateCategory(id: number, data: any, imageFile: File | null): Promise<ProductCategory> {
    const existing = await categoryRepository.findById(id);
    if(!existing) throw new Error('Categoría no encontrada.');
    
    const slug = slugify(data.name, { lower: true, strict: true });
    const existingSlug = await categoryRepository.findBySlug(slug);
    if(existingSlug && existingSlug.id !== id) {
        throw new Error('Ya existe otra categoría con este nombre/slug.');
    }
    
    let imageUrl = data.image_url;
    if (imageFile) {
        imageUrl = await saveCategoryImage(imageFile, id);
    } else if (imageUrl) {
        // Remove base url if it exists, only path should be in DB
        const baseUrl = `https://storage.googleapis.com/${process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET}/`;
        if (imageUrl.startsWith(baseUrl)) {
            imageUrl = imageUrl.substring(baseUrl.length);
        }
    }
    
    const dataToUpdate = {
        name: data.name,
        description: data.description,
        image_url: imageUrl,
        parent_id: data.parent_id || null
    };
    
    await categoryRepository.update(id, dataToUpdate);
    const updatedCategory = await categoryRepository.findById(id);
    if(!updatedCategory) throw new Error('No se pudo actualizar la categoría.');

    return {...updatedCategory, image_url: getPublicUrlForPath(updatedCategory.image_url)};
  },
  
  /**
   * Elimina una categoría.
   */
  async deleteCategory(id: number): Promise<void> {
    const hasProducts = await categoryRepository.hasProducts(id);
    if(hasProducts) throw new Error('No se puede eliminar la categoría porque tiene productos asociados.');
    
    const hasSubcategories = await categoryRepository.hasSubcategories(id);
    if(hasSubcategories) throw new Error('No se puede eliminar la categoría porque tiene subcategorías asociadas.');

    await categoryRepository.delete(id);
  }
};
