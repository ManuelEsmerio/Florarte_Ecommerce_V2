// src/services/tagService.ts
import { tagRepository } from '@/repositories/tagRepository';
import type { Tag } from '@/lib/definitions';
import { z } from 'zod';

const tagSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
});

export const tagService = {
  /**
   * Obtiene todas las etiquetas.
   */
  async getAllTags(): Promise<Tag[]> {
    return tagRepository.findAll();
  },
  
  /**
   * Crea una nueva etiqueta.
   */
  async createTag(data: any): Promise<Tag> {
    const validatedData = tagSchema.parse(data);
    
    const existing = await tagRepository.findByName(validatedData.name);
    if(existing) throw new Error('Ya existe una etiqueta con este nombre.');
    
    const newId = await tagRepository.create(validatedData);
    const newTag = await tagRepository.findById(newId);
    if(!newTag) throw new Error('No se pudo crear la etiqueta.');

    return newTag;
  },
  
  /**
   * Actualiza una etiqueta existente.
   */
  async updateTag(id: number, data: any): Promise<Tag> {
    const validatedData = tagSchema.parse(data);

    const existingName = await tagRepository.findByName(validatedData.name);
    if(existingName && existingName.id !== id) {
        throw new Error('Ya existe otra etiqueta con este nombre.');
    }
    
    await tagRepository.update(id, validatedData);
    const updatedTag = await tagRepository.findById(id);
    if(!updatedTag) throw new Error('No se pudo actualizar la etiqueta.');

    return updatedTag;
  },
  
  /**
   * Elimina una etiqueta.
   */
  async deleteTag(id: number): Promise<void> {
    const hasProducts = await tagRepository.hasProducts(id);
    if(hasProducts) throw new Error('No se puede eliminar la etiqueta porque tiene productos asociados.');
    
    await tagRepository.delete(id);
  }
};
