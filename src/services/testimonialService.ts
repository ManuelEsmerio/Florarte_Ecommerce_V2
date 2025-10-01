// src/services/testimonialService.ts
import { testimonialRepository } from '../repositories/testimonialRepository';
import { mapDbTestimonialToTestimonial } from '../mappers/testimonialMapper';
import type { Testimonial } from '@/lib/definitions';
import { dbWithAudit } from '@/lib/db';

export const testimonialService = {
  /**
   * Obtiene los testimonios aprobados para mostrar en la página de inicio.
   */
  async getApprovedTestimonials(): Promise<Testimonial[]> {
    const dbTestimonials = await testimonialRepository.findApproved();
    return dbTestimonials.map(mapDbTestimonialToTestimonial);
  },

  /**
   * Permite a un usuario enviar o actualizar un testimonio para un pedido.
   * Si ya existe un testimonio para la orden con estado 'pendiente', lo actualiza.
   * Si no existe, lo crea.
   */
  async upsertTestimonial(userId: number, orderId: number, rating: number, comment: string): Promise<{ id: number, action: 'created' | 'updated' }> {
    return dbWithAudit(userId, async (conn) => {
      const existing = await testimonialRepository.findByOrder(conn, orderId);
      
      if (existing) {
        if (existing.status !== 'pendiente') {
          throw new Error('No puedes editar una reseña que ya ha sido procesada.');
        }
        await testimonialRepository.update(conn, existing.id, { rating, comment });
        return { id: existing.id, action: 'updated' };
      } else {
        const newId = await testimonialRepository.submit(conn, userId, orderId, rating, comment);
        return { id: newId, action: 'created' };
      }
    });
  },

  /**
   * Permite a un administrador cambiar el estado de un testimonio.
   */
  async setTestimonialStatus(id: number, status: 'pending' | 'approved' | 'rejected', adminId: number): Promise<boolean> {
    return dbWithAudit(adminId, (conn) =>
      testimonialRepository.setStatus(conn, id, status)
    );
  }
};
