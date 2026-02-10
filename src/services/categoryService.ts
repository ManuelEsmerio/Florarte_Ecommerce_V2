// src/services/categoryService.ts
import { categoryRepository } from '../repositories/categoryRepository';
import type { ProductCategory } from '@/lib/definitions';
import { getPublicUrlForPath } from '@/utils/file-utils';
import { saveCategoryImage, deleteLocalFile } from './file.service';
import { z } from 'zod';

const categorySchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  description: z.string().min(10, 'La descripción es muy corta.'),
  parent_id: z.coerce.number().optional().nullable(),
  show_on_home: z.boolean().default(false),
});

// Mock de dbWithAudit ya que no hay transacciones reales
const dbWithAudit = async <T>(userId: number, fn: () => Promise<T>): Promise<T> => fn();

export const categoryService = {
  async getHomePageCategories(): Promise<ProductCategory[]> {
    const dbCategories = await categoryRepository.findAll();
    return dbCategories
      .filter(c => c.show_on_home)
      .map(c => ({
        ...c,
        image_url: getPublicUrlForPath(c.image_url) || '/placehold.webp',
        show_on_home: !!c.show_on_home,
    }));
  },

  async getAllCategories(): Promise<ProductCategory[]> {
    const dbCategories = await categoryRepository.findAll();
    return dbCategories.map(c => ({
        ...c,
        image_url: getPublicUrlForPath(c.image_url) || '/placehold.webp',
        show_on_home: !!c.show_on_home,
    }));
  },
  
  async createCategory(data: any, imageFile: File | null, creatorId: number): Promise<ProductCategory> {
    const validatedData = categorySchema.parse(data);
    
    const existing = await categoryRepository.findByName(validatedData.name);
    if(existing) throw new Error('Ya existe una categoría con este nombre.');
    
    let imageUrl = null;
    // En modo mock, el ID es temporal y se genera en el repo.
    if (imageFile) {
        // Simulamos la creación de una URL. En una app real, aquí se subiría a un storage.
        imageUrl = URL.createObjectURL(imageFile); 
    }
    
    const createParams = {
        ...validatedData,
        image_url: imageUrl,
    };

    const newCategory = await dbWithAudit(creatorId, async () => {
      return categoryRepository.create(createParams);
    });

    return {...newCategory, image_url: newCategory.image_url, show_on_home: !!newCategory.show_on_home};
  },
  
  async updateCategory(id: number, data: any, imageFile: File | null, editorId: number): Promise<ProductCategory> {
    const existing = await categoryRepository.findById(id);
    if(!existing) throw new Error('Categoría no encontrada.');
    
    const validatedData = categorySchema.parse(data);

    let imageUrl = existing.image_url;
     if (imageFile) {
        if (existing.image_url && !existing.image_url.startsWith('blob:')) {
            // No podemos borrar blobs, pero sí archivos locales si existieran
        }
        imageUrl = URL.createObjectURL(imageFile);
    }

    const updateParams = {
        ...validatedData,
        image_url: imageUrl,
    };
    
    const updatedCategory = await dbWithAudit(editorId, async () => {
        return await categoryRepository.update(id, updateParams);
    });
    
    if(!updatedCategory) throw new Error('No se pudo actualizar la categoría.');

    return {...updatedCategory, image_url: updatedCategory.image_url, show_on_home: !!updatedCategory.show_on_home};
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
    
    await dbWithAudit(deleterId, () => 
        categoryRepository.delete(id)
    );
  }
};
