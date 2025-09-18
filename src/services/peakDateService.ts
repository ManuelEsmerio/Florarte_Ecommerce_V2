// src/services/peakDateService.ts
import { peakDateRepository } from '@/repositories/peakDateRepository';
import type { PeakDate } from '@/lib/definitions';
import { z } from 'zod';
import { dbWithAudit } from '@/lib/db';
import { addYears, getYear } from 'date-fns';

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
        is_coupon_restricted: Boolean(d.is_coupon_restricted)
    }));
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
    
    const newPeakDate = (await this.getAllPeakDates()).find(p => p.name === validatedData.name);
    if(!newPeakDate) throw new Error('No se pudo crear el registro.');

    return newPeakDate;
  },
  
  /**
   * Actualiza una fecha pico existente.
   */
  async updatePeakDate(id: number, data: any, editorId: number): Promise<PeakDate> {
    const validatedData = peakDateSchema.parse(data);
    const originalPeakDate = await peakDateRepository.findById(id);
    if (!originalPeakDate) throw new Error('Fecha pico no encontrada');

    // Actualizar la fecha principal
    await dbWithAudit(editorId, conn =>
      peakDateRepository.update(conn, id, validatedData)
    );

    const baseDate = new Date(validatedData.peak_date.replace(/-/g, '/'));
    const baseYear = getYear(baseDate);

    // Si se activó "repetir"
    if (validatedData.repeat_annually) {
        const datesToCreate = [];
        for (let i = 1; i < 5; i++) {
            const nextDate = addYears(baseDate, i);
            datesToCreate.push({
                ...validatedData,
                peak_date: nextDate.toISOString().split('T')[0],
            });
        }
        await dbWithAudit(editorId, async (conn) => {
            for (const dateData of datesToCreate) {
                await peakDateRepository.createOrUpdateByNameAndYear(conn, dateData);
            }
        });
    } else {
    // Si se desactivó "repetir", eliminar futuras
        const existingRecurrent = await peakDateRepository.findByName(validatedData.name);
        const idsToDelete = existingRecurrent
            .filter(p => getYear(new Date(p.peak_date.replace(/-/g, '/'))) > baseYear)
            .map(p => p.id);

        if (idsToDelete.length > 0) {
            await dbWithAudit(editorId, async (conn) => {
                for (const idToDelete of idsToDelete) {
                    await peakDateRepository.delete(conn, idToDelete);
                }
            });
        }
    }
    
    const updatedPeakDate = await peakDateRepository.findById(id);
    if(!updatedPeakDate) throw new Error('No se pudo actualizar el registro.');

    return {...updatedPeakDate, is_coupon_restricted: Boolean(updatedPeakDate.is_coupon_restricted)};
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
