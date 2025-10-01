// src/repositories/testimonialRepository.ts
import db from '@/lib/db';
import type { RowDataPacket, ResultSetHeader, PoolConnection } from 'mysql2/promise';

export const testimonialRepository = {
  /**
   * Obtiene todos los testimonios que han sido aprobados.
   * Une las tablas `testimonial` y `users` para obtener el nombre del autor.
   * @returns Una promesa que resuelve a un array de testimonios con datos del usuario.
   */
  async findApproved(): Promise<any[]> {
    // La consulta SQL une las tablas y selecciona solo los testimonios con estado 'aprobado'.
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
      FROM testimonial t
      JOIN users u ON t.user_id = u.id
      WHERE t.status = 'aprobado' AND t.is_deleted = 0
      ORDER BY t.created_at DESC;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows;
  },

  /**
   * Envía un nuevo testimonio usando el Stored Procedure.
   */
  async submit(connection: PoolConnection, userId: number, orderId: number, rating: number, comment: string): Promise<number> {
    const sql = 'CALL sp_Testimonial_Submit(?, ?, ?, ?, @new_id)';
    await connection.query(sql, [userId, orderId, rating, comment]);
    const [[{ new_id }]] = await connection.query('SELECT @new_id as new_id');
    return new_id as number;
  },

  /**
   * Actualiza el estado de un testimonio usando el Stored Procedure.
   */
  async setStatus(connection: PoolConnection, id: number, status: 'pending' | 'approved' | 'rejected'): Promise<boolean> {
    const sql = 'CALL sp_Testimonial_SetStatus(?, ?)';
    const [result] = await connection.query<ResultSetHeader>(sql, [id, status]);
    return result.affectedRows > 0;
  }
};

    