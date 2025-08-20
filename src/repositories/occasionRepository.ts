// src/repositories/occasionRepository.ts
import db from '@/lib/db';
import type { Occasion } from '@/lib/definitions';
import type { RowDataPacket } from 'mysql2/promise';

export const occasionRepository = {
  /**
   * Obtiene todas las ocasiones de la base de datos.
   * @returns Una promesa que resuelve a un array de todas las Occasion.
   */
  async findAll(): Promise<Occasion[]> {
    const sql = `
      SELECT id, name, slug, description
      FROM occasions
      ORDER BY name ASC;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows as Occasion[];
  },
};
