// src/services/announcementService.ts
'use server';

import { announcementRepository } from '../repositories/announcementRepository';
import type { Announcement } from '@/lib/definitions';
import { z } from 'zod';
import { dbWithAudit } from '@/lib/db';
import { saveImageLocally, deleteLocalFile } from './file.service';
import { getPublicUrlForPath } from '@/utils/file-utils';

const announcementSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional().nullable(),
  button_text: z.string().optional().nullable(),
  button_link: z.string().optional().nullable(),
  image_url: z.string().min(1, "La imagen de escritorio es requerida."),
  image_mobile_url: z.string().optional().nullable(),
  is_active: z.boolean().default(true),
  start_at: z.date().optional().nullable(),
  end_at: z.date().optional().nullable(),
  sort_order: z.number().int().default(0),
});

export const announcementService = {
  async getAllAnnouncements(): Promise<Announcement[]> {
    const dbAnnouncements = await announcementRepository.findAll();
    return dbAnnouncements.map(ad => ({
      ...ad,
      is_active: Boolean(ad.is_active),
      image_url: getPublicUrlForPath(ad.image_url),
      image_mobile_url: ad.image_mobile_url ? getPublicUrlForPath(ad.image_mobile_url) : null,
      start_at: ad.start_at ? new Date(ad.start_at).toISOString() : null,
      end_at: ad.end_at ? new Date(ad.end_at).toISOString() : null,
    }));
  },

  async create(data: any, images: { desktop?: File, mobile?: File }, creatorId: number): Promise<Announcement> {
    if (!images.desktop) throw new Error("La imagen de escritorio es requerida.");

    const newId = await dbWithAudit(creatorId, async conn => {
      const desktopPath = await saveImageLocally(images.desktop!, 'announcements', 'temp-id');
      let mobilePath: string | null = null;
      if (images.mobile) {
        mobilePath = await saveImageLocally(images.mobile, 'announcements', 'temp-id');
      }
      
      const validatedData = announcementSchema.parse({
          ...data,
          image_url: desktopPath,
          image_mobile_url: mobilePath,
      });

      return await announcementRepository.create(conn, validatedData);
    });

    const newAnnouncement = await announcementRepository.findById(newId);
    if (!newAnnouncement) throw new Error("No se pudo crear el anuncio.");
    
    return { ...newAnnouncement, is_active: Boolean(newAnnouncement.is_active) };
  },

  async update(id: number, data: any, images: { desktop?: File, mobile?: File }, editorId: number): Promise<Announcement> {
    const existing = await announcementRepository.findById(id);
    if (!existing) throw new Error("Anuncio no encontrado.");

    let desktopPath = existing.image_url;
    if (images.desktop) {
        if(desktopPath) await deleteLocalFile(desktopPath);
        desktopPath = await saveImageLocally(images.desktop, 'announcements', id);
    }
    
    let mobilePath = existing.image_mobile_url;
    if (images.mobile) {
        if(mobilePath) await deleteLocalFile(mobilePath);
        mobilePath = await saveImageLocally(images.mobile, 'announcements', id);
    } else if (data.image_mobile_url === '') { // Check if user wants to remove mobile image
        if(mobilePath) await deleteLocalFile(mobilePath);
        mobilePath = null;
    }
    
    const validatedData = announcementSchema.partial().parse({
        ...data,
        image_url: desktopPath,
        image_mobile_url: mobilePath,
    });
    
    await dbWithAudit(editorId, conn => announcementRepository.update(conn, id, validatedData));
    
    const updatedAd = await announcementRepository.findById(id);
    if(!updatedAd) throw new Error("Error al obtener el anuncio actualizado.");

    return { ...updatedAd, is_active: Boolean(updatedAd.is_active) };
  },

  async delete(id: number, deleterId: number): Promise<void> {
    const existing = await announcementRepository.findById(id);
    await dbWithAudit(deleterId, conn => announcementRepository.delete(conn, id));
    if (existing?.image_url) await deleteLocalFile(existing.image_url);
    if (existing?.image_mobile_url) await deleteLocalFile(existing.image_mobile_url);
  },
};
