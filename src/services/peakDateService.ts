
// src/services/peakDateService.ts
import { peakDateRepository } from '@/repositories/peakDateRepository';
import type { PeakDate } from '@/lib/definitions';
import { z } from 'zod';
import { format } from 'date-fns';

const peakDateSchema = z.object({
  name: z.string().min(3, 'El nombre del evento es requerido.'),
  date_range: z.object({
    from: z.date(),
    to: z.date(),
  }),
  price_multiplier: z.number().min(1),
});

export const peakDateService = {
  /**
   * Obtiene todas las fechas pico.
   */
  async getAllPeakDates(): Promise<PeakDate[]> {
    return peakDateRepository.findAll();
  },
  
  /**
   * Crea una nueva fecha pico.
   */
  async createPeakDate(data: any): Promise<PeakDate> {
    const validatedData = peakDateSchema.parse(data);
    
    const dataToCreate = {
        name: validatedData.name,
        start_date: format(validatedData.date_range.from, 'yyyy-MM-dd'),
        end_date: format(validatedData.date_range.to, 'yyyy-MM-dd'),
        price_multiplier: validatedData.price_multiplier,
    };

    const newId = await peakDateRepository.create(dataToCreate);
    const newPeakDate = await peakDateRepository.findById(newId);
    if(!newPeakDate) throw new Error('No se pudo crear el registro.');

    return newPeakDate;
  },
  
  /**
   * Actualiza una fecha pico existente.
   */
  async updatePeakDate(id: number, data: any): Promise<PeakDate> {
    const validatedData = peakDateSchema.parse(data);
    
    const dataToUpdate = {
        name: validatedData.name,
        start_date: format(validatedData.date_range.from, 'yyyy-MM-dd'),
        end_date: format(validatedData.date_range.to, 'yyyy-MM-dd'),
        price_multiplier: validatedData.price_multiplier,
    };
    
    await peakDateRepository.update(id, dataToUpdate);
    const updatedPeakDate = await peakDateRepository.findById(id);
    if(!updatedPeakDate) throw new Error('No se pudo actualizar el registro.');

    return updatedPeakDate;
  },
  
  /**
   * Elimina una fecha pico.
   */
  async deletePeakDate(id: number): Promise<void> {
    await peakDateRepository.delete(id);
  }
};
