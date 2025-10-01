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
   * Permite a un usuario enviar un testimonio para un pedido.
   */
  async submitTestimonial(userId: number, orderId: number, rating: number, comment: string): Promise<number> {
    // Aquí podrían ir validaciones, como verificar que el pedido pertenece al usuario
    // y que ya fue entregado.
    return dbWithAudit(userId, (conn) => 
      testimonialRepository.submit(conn, userId, orderId, rating, comment)
    );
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
