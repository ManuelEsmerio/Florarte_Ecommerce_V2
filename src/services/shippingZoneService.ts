// src/services/shippingZoneService.ts
import { shippingZoneRepository } from '@/repositories/shippingZoneRepository';
import { mapDbShippingZoneToShippingZone } from '@/mappers/shippingZoneMapper';
import type { ShippingZone, DbShippingZone } from '@/lib/definitions';
import { z } from 'zod';
import db from '@/lib/db';

const shippingZoneSchema = z.object({
  postal_code: z.string().length(5, 'El código postal debe tener 5 dígitos.'),
  locality: z.string().min(3, 'La localidad es requerida.'),
  shipping_cost: z.number().int().min(0, 'El costo no puede ser negativo.'),
});

export const shippingZoneService = {
  /**
   * Obtiene todas las zonas de envío y las formatea para su uso en la aplicación.
   * @returns Una promesa que resuelve a un array de ShippingZone.
   */
  async getAllShippingZones(): Promise<ShippingZone[]> {
    const dbZones = await shippingZoneRepository.findAll();
    return dbZones.map(mapDbShippingZoneToShippingZone);
  },

  /**
   * Obtiene una zona de envío específica por su ID.
   */
  async getZoneById(id: number): Promise<ShippingZone | null> {
    const dbZone = await shippingZoneRepository.findById(id);
    if (!dbZone) return null;
    return mapDbShippingZoneToShippingZone(dbZone);
  },

  /**
   * Obtiene una zona de envío específica por su código postal.
   */
  async getZoneByPostalCode(postalCode: string): Promise<ShippingZone | null> {
    const dbZone = await shippingZoneRepository.findByPostalCode(postalCode);
    if (!dbZone) return null;
    return mapDbShippingZoneToShippingZone(dbZone);
  },
  
  /**
   * Crea una nueva zona de envío.
   */
  async createShippingZone(data: any, creatorId: number): Promise<ShippingZone> {
    const validatedData = shippingZoneSchema.parse(data);
    
    const existing = await shippingZoneRepository.findByPostalCode(validatedData.postal_code);
    if (existing) {
        throw new Error('Ya existe una zona con este código postal.');
    }

    const newId = await db.executeWithAudit(creatorId, conn =>
      shippingZoneRepository.create(validatedData, conn)
    );
    const newZone = await shippingZoneRepository.findById(newId);
    if (!newZone) throw new Error('Error al crear la zona de envío.');

    return mapDbShippingZoneToShippingZone(newZone);
  },

  /**
   * Actualiza una zona de envío existente.
   */
  async updateShippingZone(id: number, data: any, editorId: number): Promise<ShippingZone> {
    const validatedData = shippingZoneSchema.partial().parse(data);

    if (validatedData.postal_code) {
        const existing = await shippingZoneRepository.findByPostalCode(validatedData.postal_code);
        if (existing && existing.id !== id) {
            throw new Error('Ya existe otra zona con este código postal.');
        }
    }
    
    await db.executeWithAudit(editorId, conn =>
      shippingZoneRepository.update(id, validatedData, conn)
    );
    const updatedZone = await shippingZoneRepository.findById(id);
    if (!updatedZone) throw new Error('Zona no encontrada después de actualizar.');

    return mapDbShippingZoneToShippingZone(updatedZone);
  },

  /**
   * Elimina una zona de envío.
   */
  async deleteShippingZone(id: number, deleterId: number): Promise<boolean> {
    return db.executeWithAudit(deleterId, conn =>
      shippingZoneRepository.delete(id, conn)
    );
  }
};
