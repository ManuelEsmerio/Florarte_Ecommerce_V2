// src/services/peakDateService.ts
import { peakDateRepository } from '../repositories/peakDateRepository';
import type { PeakDate } from '@/lib/definitions';
import { z } from 'zod';
import { dbWithAudit } from '@/lib/db';
import { addYears, getYear, format, isValid, parseISO } from 'date-fns';

const peakDateSchema = z.object({
  name: z.string().min(3, 'El nombre del evento es requerido.'),
  peak_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "El formato de fecha debe ser YYYY-MM-DD."),
  is_coupon_restricted: z.boolean(),
  repeat_annually: z.boolean().optional(),
});

export const peakDateService = {
  /**
   * Obtiene todas las fechas pico.
   */
  async getAllPeakDates(): Promise<PeakDate[]> {
    const dbDates = await peakDateRepository.findAll();
    return dbDates.map(d => ({
        ...d,
        peak_date: new Date(d.peak_date.replace(/-/g, '/')), // Asegura que se parsea como fecha local
        is_coupon_restricted: Boolean(d.is_coupon_restricted)
    }));
  },

  async isPeakDay(date: string): Promise<boolean> {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }
    const targetDate = parseISO(date);
    if(!isValid(targetDate)) return false;

    const dbDates = await peakDateRepository.findByDate(date);
    return dbDates.length > 0;
  },
  
  /**
   * Crea una nueva fecha pico.
   */
  async createPeakDate(data: any, creatorId: number): Promise<PeakDate> {
    const validatedData = peakDateSchema.parse(data);
    
    if (validatedData.repeat_annually) {
        const baseDate = new Date(validatedData.peak_date.replace(/-/g, '/'));
        const datesToCreate = [];
        for (let i = 0; i < 5; i++) {
            const nextDate = addYears(baseDate, i);
            datesToCreate.push({
                ...validatedData,
                peak_date: nextDate.toISOString().split('T')[0],
            });
        }
        
        await dbWithAudit(creatorId, async (conn) => {
            for (const dateData of datesToCreate) {
                await peakDateRepository.create(conn, dateData);
            }
        });
        
    } else {
        await dbWithAudit(creatorId, conn =>
          peakDateRepository.create(conn, validatedData)
        );
    }
    
    const newPeakDates = await this.getAllPeakDates();
    const newPeakDate = newPeakDates.find(p => p.name === validatedData.name && p.peak_date.toISOString().startsWith(validatedData.peak_date));

    if(!newPeakDate) throw new Error('No se pudo crear el registro.');

    return newPeakDate;
  },
  
  /**
   * Actualiza una fecha pico existente.
   * La lógica de repetición anual ha sido removida de la actualización.
   */
  async updatePeakDate(id: number, data: any, editorId: number): Promise<PeakDate> {
    const validatedData = peakDateSchema.partial().parse(data);
    const originalPeakDate = await peakDateRepository.findById(id);
    if (!originalPeakDate) throw new Error('Fecha pico no encontrada');
    
    await dbWithAudit(editorId, conn =>
      peakDateRepository.update(conn, id, validatedData)
    );
    
    const updatedPeakDateRaw = await peakDateRepository.findById(id);
    if(!updatedPeakDateRaw) throw new Error('No se pudo actualizar el registro.');

    return {
        ...updatedPeakDateRaw, 
        peak_date: new Date(updatedPeakDateRaw.peak_date.replace(/-/g, '/')),
        is_coupon_restricted: Boolean(updatedPeakDateRaw.is_coupon_restricted)
    };
  },
  
  /**
   * Elimina una fecha pico.
   */
  async deletePeakDate(id: number, deleterId: number): Promise<void> {
    await dbWithAudit(deleterId, conn =>
      peakDateRepository.delete(conn, id)
    );
  }
};
