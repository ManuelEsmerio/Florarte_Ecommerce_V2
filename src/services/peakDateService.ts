
// src/services/peakDateService.ts
import { peakDateRepository } from '@/repositories/peakDateRepository';
import type { PeakDate } from '@/lib/definitions';
import { z } from 'zod';
import db from '@/lib/db';

const peakDateSchema = z.object({
  name: z.string().min(3, 'El nombre del evento es requerido.'),
  peak_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "El formato de fecha debe ser YYYY-MM-DD."),
  is_coupon_restricted: z.boolean(),
});

export const peakDateService = {
  /**
   * Obtiene todas las fechas pico.
   */
  async getAllPeakDates(): Promise<PeakDate[]> {
    const dbDates = await peakDateRepository.findAll();
    return dbDates.map(d => ({
        ...d,
        is_coupon_restricted: Boolean(d.is_coupon_restricted)
    }));
  },
  
  /**
   * Crea una nueva fecha pico.
   */
  async createPeakDate(data: any, creatorId: number): Promise<PeakDate> {
    const validatedData = peakDateSchema.parse(data);
    
    const dataToCreate = {
        name: validatedData.name,
        peak_date: validatedData.peak_date,
        is_coupon_restricted: validatedData.is_coupon_restricted,
    };

    const newId = await db.executeWithAudit(creatorId, conn =>
      peakDateRepository.create(dataToCreate, conn)
    );
    const newPeakDate = await peakDateRepository.findById(newId);
    if(!newPeakDate) throw new Error('No se pudo crear el registro.');

    return {...newPeakDate, is_coupon_restricted: Boolean(newPeakDate.is_coupon_restricted)};
  },
  
  /**
   * Actualiza una fecha pico existente.
   */
  async updatePeakDate(id: number, data: any, editorId: number): Promise<PeakDate> {
    const validatedData = peakDateSchema.parse(data);
    
    const dataToUpdate = {
        name: validatedData.name,
        peak_date: validatedData.peak_date,
        is_coupon_restricted: validatedData.is_coupon_restricted,
    };
    
    await db.executeWithAudit(editorId, conn =>
      peakDateRepository.update(id, dataToUpdate, conn)
    );
    const updatedPeakDate = await peakDateRepository.findById(id);
    if(!updatedPeakDate) throw new Error('No se pudo actualizar el registro.');

    return {...updatedPeakDate, is_coupon_restricted: Boolean(updatedPeakDate.is_coupon_restricted)};
  },
  
  /**
   * Elimina una fecha pico.
   */
  async deletePeakDate(id: number, deleterId: number): Promise<void> {
    await db.executeWithAudit(deleterId, conn =>
      peakDateRepository.delete(id, conn)
    );
  }
};
