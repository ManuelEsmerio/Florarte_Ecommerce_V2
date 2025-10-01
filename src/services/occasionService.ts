// src/services/occasionService.ts
import { occasionRepository } from '../repositories/occasionRepository';
import type { Occasion } from '@/lib/definitions';
import slugify from 'slugify';
import { z } from 'zod';
import { dbWithAudit } from '@/lib/db';
import { saveOccasionImage, deleteLocalFile } from './file.service';
import { getPublicUrlForPath } from '@/utils/file-utils';

const occasionSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  description: z.string().min(10, 'La descripción debe tener al menos 10 caracteres.'),
  show_on_home: z.boolean().default(false),
});

export const occasionService = {
  /**
   * Obtiene todas las ocasiones.
   */
  async getAllOccasions(): Promise<Occasion[]> {
    const dbOccasions = await occasionRepository.findAll();
    return dbOccasions.map(o => {
        const imageUrl = getPublicUrlForPath(o.image_url);
        return {
            ...o,
            image_url: imageUrl || '/placehold.webp',
            show_on_home: !!o.show_on_home,
        }
    });
  },
  
  /**
   * Crea una nueva ocasión.
   */
  async createOccasion(data: any, imageFile: File | null, creatorId: number): Promise<Occasion> {
    const validatedData = occasionSchema.parse(data);
    const slug = slugify(validatedData.name, { lower: true, strict: true });
    
    const existing = await occasionRepository.findBySlug(slug);
    if(existing) throw new Error('Ya existe una ocasión con este nombre/slug.');
    
    let imageUrl: string | null = null;
    if (imageFile) {
        // We need an ID to save the image, so we'll create the record first, then update it.
    }

    const dataToCreate: Omit<Occasion, 'id' | 'image_url'> & { image_url: string | null } = {
        name: validatedData.name,
        slug,
        description: validatedData.description,
        image_url: null,
        show_on_home: validatedData.show_on_home,
    };

    const newId = await dbWithAudit(creatorId, conn =>
      occasionRepository.create(conn, dataToCreate)
    );

    if (imageFile) {
        imageUrl = await saveOccasionImage(imageFile, newId);
        await dbWithAudit(creatorId, conn =>
            occasionRepository.update(conn, newId, { image_url: imageUrl })
        );
    }
    
    const newOccasion = await occasionRepository.findById(newId);
    if(!newOccasion) throw new Error('No se pudo crear la ocasión.');

    return {...newOccasion, image_url: getPublicUrlForPath(newOccasion.image_url), show_on_home: !!newOccasion.show_on_home};
  },
  
  /**
   * Actualiza una ocasión existente.
   */
  async updateOccasion(id: number, data: any, imageFile: File | null, editorId: number): Promise<Occasion> {
    const existing = await occasionRepository.findById(id);
    if (!existing) throw new Error('Ocasión no encontrada.');

    const validatedData = occasionSchema.parse(data);
    const slug = slugify(validatedData.name, { lower: true, strict: true });

    const existingSlug = await occasionRepository.findBySlug(slug);
    if(existingSlug && existingSlug.id !== id) {
        throw new Error('Ya existe otra ocasión con este nombre/slug.');
    }
    
    let imageUrl = existing.image_url;
    if (imageFile) {
        if(imageUrl) await deleteLocalFile(imageUrl);
        imageUrl = await saveOccasionImage(imageFile, id);
    }
    
    const dataToUpdate: Partial<Omit<Occasion, 'id'>> & { image_url?: string | null } = {
        name: validatedData.name,
        slug,
        description: validatedData.description,
        image_url: imageUrl,
        show_on_home: validatedData.show_on_home,
    };
    
    await dbWithAudit(editorId, conn =>
      occasionRepository.update(conn, id, dataToUpdate)
    );
    const updatedOccasion = await occasionRepository.findById(id);
    if(!updatedOccasion) throw new Error('No se pudo actualizar la ocasión.');

    return {...updatedOccasion, image_url: getPublicUrlForPath(updatedOccasion.image_url), show_on_home: !!updatedOccasion.show_on_home};
  },
  
  /**
   * Elimina una ocasión.
   */
  async deleteOccasion(id: number, deleterId: number): Promise<void> {
    const existing = await occasionRepository.findById(id);

    const hasProducts = await occasionRepository.hasProducts(id);
    if(hasProducts) throw new Error('No se puede eliminar la ocasión porque tiene productos asociados.');
    
    await dbWithAudit(deleterId, conn =>
      occasionRepository.delete(conn, id)
    );

    if (existing?.image_url) {
      await deleteLocalFile(existing.image_url);
    }
  }
};
