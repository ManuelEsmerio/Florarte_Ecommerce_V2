// src/services/testimonialService.ts
import { testimonialRepository } from '@/repositories/testimonialRepository';
import { mapDbTestimonialToTestimonial } from '@/mappers/testimonialMapper';
import { testimonials as mockTestimonials } from '@/lib/data/testimonials-data'; // Usamos datos de prueba
import type { Testimonial } from '@/lib/definitions';

export const testimonialService = {
  /**
   * Obtiene los testimonios aprobados para mostrar en la página de inicio.
   * En un entorno real, esto llamaría al repositorio para consultar la BD.
   */
  async getApprovedTestimonials(): Promise<Testimonial[]> {
    // Simulación: en un caso real, la lógica sería:
    // const dbTestimonials = await testimonialRepository.findApproved();
    // return dbTestimonials.map(mapDbTestimonialToTestimonial);

    // Para esta implementación, usamos datos de prueba directamente.
    return mockTestimonials.filter(t => t.status === 'approved');
  },
};
