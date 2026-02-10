// src/services/categoryService.ts
import { categoryRepository } from '../repositories/categoryRepository';
import type { ProductCategory } from '@/lib/definitions';
import { getPublicUrlForPath } from '@/utils/file-utils';
import { saveCategoryImage, deleteLocalFile } from './file.service';

const dbWithAudit = async <T>(userId: number, fn: () => Promise<T>): Promise<T> => fn();

export const categoryService = {
  async getHomePageCategories(): Promise<ProductCategory[]> {
    const dbCategories = await categoryRepository.findAll();
    return dbCategories.map(c => ({
        ...c,
        image_url: c.image_url ? getPublicUrlForPath(c.image_url) : '/placehold.webp',
        show_on_home: !!c.show_on_home,
    }));
  },

  async getAllCategories(): Promise<ProductCategory[]> {
    const dbCategories = await categoryRepository.findAll();
    return dbCategories.map(c => ({
        ...c,
        image_url: c.image_url ? getPublicUrlForPath(c.image_url) : '/placehold.webp',
        show_on_home: !!c.show_on_home,
    }));
  },
  
  async createCategory(data: any, imageFile: File | null, creatorId: number): Promise<ProductCategory> {
    const existing = await categoryRepository.findByName(data.name);
    if(existing) throw new Error('Ya existe una categoría con este nombre.');
    
    let imageUrl = null;
    const newId = Date.now();
    if (imageFile) {
        imageUrl = await saveCategoryImage(imageFile, newId);
    }
    
    const createParams = {
        id: newId,
        ...data,
        image_url: imageUrl,
    };

    const newCategory = await dbWithAudit(creatorId, async () => {
      return categoryRepository.create(createParams);
    });

    if(!newCategory) throw new Error('No se pudo obtener la categoría recién creada.');

    return {...newCategory, image_url: getPublicUrlForPath(newCategory.image_url), show_on_home: !!newCategory.show_on_home};
  },
  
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
        ...updateData,
        image_url: imageUrl,
    };
    
    const updatedCategory = await dbWithAudit(editorId, async () => {
        return await categoryRepository.update(id, updateParams);
    });
    
    if(!updatedCategory) throw new Error('No se pudo actualizar la categoría.');

    return {...updatedCategory, image_url: getPublicUrlForPath(updatedCategory.image_url), show_on_home: !!updatedCategory.show_on_home};
  },
  
  async toggleCategoryShowOnHome(categoryId: number, showOnHome: boolean, editorId: number): Promise<void> {
    await dbWithAudit(editorId, () => 
      categoryRepository.toggleShowOnHome(categoryId, showOnHome)
    );
  },

  async deleteCategory(id: number, deleterId: number): Promise<void> {
    const hasProducts = await categoryRepository.hasProducts(id);
    if(hasProducts) throw new Error('No se puede eliminar la categoría porque tiene productos asociados.');
    
    const hasSubcategories = await categoryRepository.hasSubcategories(id);
    if(hasSubcategories) throw new Error('No se puede eliminar la categoría porque tiene subcategorías asociadas.');
    
    const existing = await categoryRepository.findById(id);

    await dbWithAudit(deleterId, () => 
        categoryRepository.delete(id)
    );

    if (existing?.image_url) {
        await deleteLocalFile(existing.image_url);
    }
  }
};
