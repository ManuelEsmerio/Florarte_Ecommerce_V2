
// src/repositories/testimonialRepository.ts
import db from '@/lib/db';
import type { RowDataPacket } from 'mysql2/promise';

export const testimonialRepository = {
  /**
   * Obtiene todos los testimonios que han sido aprobados.
   * Une las tablas `testimonials` y `users` para obtener el nombre del autor.
   * @returns Una promesa que resuelve a un array de testimonios con datos del usuario.
   */
  async findApproved(): Promise<any[]> {
    // La consulta SQL une las tablas y selecciona solo los testimonios con estado 'approved'.
    // También selecciona el nombre y la URL de la foto de perfil del usuario para mostrarlos.
    const sql = `
      SELECT 
        t.id,
        t.user_id,
        u.name as user_name,
        u.profile_pic_url as user_profile_pic,
        t.order_id,
        t.rating,
        t.comment,
        t.status,
        t.created_at
      FROM testimonials t
      JOIN users u ON t.user_id = u.id
      WHERE t.status = 'approved'
      ORDER BY t.created_at DESC;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows;
  },
};
