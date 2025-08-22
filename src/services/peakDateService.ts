
// src/services/peakDateService.ts
import { peakDateRepository } from '@/repositories/peakDateRepository';
import type { PeakDate } from '@/lib/definitions';
import { z } from 'zod';
import { format, startOfDay } from 'date-fns';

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
  async createPeakDate(data: any): Promise<PeakDate> {
    const validatedData = peakDateSchema.parse(data);
    
    const dataToCreate = {
        name: validatedData.name,
        peak_date: validatedData.peak_date,
        is_coupon_restricted: validatedData.is_coupon_restricted,
    };

    const newId = await peakDateRepository.create(dataToCreate);
    const newPeakDate = await peakDateRepository.findById(newId);
    if(!newPeakDate) throw new Error('No se pudo crear el registro.');

    return {...newPeakDate, is_coupon_restricted: Boolean(newPeakDate.is_coupon_restricted)};
  },
  
  /**
   * Actualiza una fecha pico existente.
   */
  async updatePeakDate(id: number, data: any): Promise<PeakDate> {
    const validatedData = peakDateSchema.parse(data);
    
    const dataToUpdate = {
        name: validatedData.name,
        peak_date: validatedData.peak_date,
        is_coupon_restricted: validatedData.is_coupon_restricted,
    };
    
    await peakDateRepository.update(id, dataToUpdate);
    const updatedPeakDate = await peakDateRepository.findById(id);
    if(!updatedPeakDate) throw new Error('No se pudo actualizar el registro.');

    return {...updatedPeakDate, is_coupon_restricted: Boolean(updatedPeakDate.is_coupon_restricted)};
  },
  
  /**
   * Elimina una fecha pico.
   */
  async deletePeakDate(id: number): Promise<void> {
    await peakDateRepository.delete(id);
  }
};
