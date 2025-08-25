// src/services/occasionService.ts
import { occasionRepository } from '@/repositories/occasionRepository';
import type { Occasion } from '@/lib/definitions';
import slugify from 'slugify';
import { z } from 'zod';
import db from '@/lib/db';

const occasionSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  description: z.string().min(10, 'La descripción debe tener al menos 10 caracteres.'),
});

export const occasionService = {
  /**
   * Obtiene todas las ocasiones.
   */
  async getAllOccasions(): Promise<Occasion[]> {
    return occasionRepository.findAll();
  },
  
  /**
   * Crea una nueva ocasión.
   */
  async createOccasion(data: any, creatorId: number): Promise<Occasion> {
    const validatedData = occasionSchema.parse(data);
    const slug = slugify(validatedData.name, { lower: true, strict: true });
    
    const existing = await occasionRepository.findBySlug(slug);
    if(existing) throw new Error('Ya existe una ocasión con este nombre/slug.');
    
    const dataToCreate = {
        name: validatedData.name,
        slug,
        description: validatedData.description,
    };

    const newId = await db.executeWithAudit(creatorId, conn =>
      occasionRepository.create(dataToCreate, conn)
    );
    const newOccasion = await occasionRepository.findById(newId);
    if(!newOccasion) throw new Error('No se pudo crear la ocasión.');

    return newOccasion;
  },
  
  /**
   * Actualiza una ocasión existente.
   */
  async updateOccasion(id: number, data: any, editorId: number): Promise<Occasion> {
    const validatedData = occasionSchema.parse(data);
    const slug = slugify(validatedData.name, { lower: true, strict: true });

    const existingSlug = await occasionRepository.findBySlug(slug);
    if(existingSlug && existingSlug.id !== id) {
        throw new Error('Ya existe otra ocasión con este nombre/slug.');
    }
    
    const dataToUpdate = {
        name: validatedData.name,
        slug,
        description: validatedData.description,
    };
    
    await db.executeWithAudit(editorId, conn =>
      occasionRepository.update(id, dataToUpdate, conn)
    );
    const updatedOccasion = await occasionRepository.findById(id);
    if(!updatedOccasion) throw new Error('No se pudo actualizar la ocasión.');

    return updatedOccasion;
  },
  
  /**
   * Elimina una ocasión.
   */
  async deleteOccasion(id: number, deleterId: number): Promise<void> {
    const hasProducts = await occasionRepository.hasProducts(id);
    if(hasProducts) throw new Error('No se puede eliminar la ocasión porque tiene productos asociados.');
    
    await db.executeWithAudit(deleterId, conn =>
      occasionRepository.delete(id, conn)
    );
  }
};
