// src/services/testimonialService.ts
import { testimonialRepository } from '@/repositories/testimonialRepository';
import { mapDbTestimonialToTestimonial } from '@/mappers/testimonialMapper';
import type { Testimonial } from '@/lib/definitions';
import db from '@/lib/db';

export const testimonialService = {
  /**
   * Obtiene los testimonios aprobados para mostrar en la página de inicio.
   * Ahora obtiene los datos desde la base de datos.
   */
  async getApprovedTestimonials(): Promise<Testimonial[]> {
    const dbTestimonials = await testimonialRepository.findApproved();
    return dbTestimonials.map(mapDbTestimonialToTestimonial);
  },
};
