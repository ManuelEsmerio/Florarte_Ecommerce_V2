// src/repositories/tagRepository.ts
import db from '@/lib/db';
import type { Tag } from '@/lib/definitions';
import type { RowDataPacket } from 'mysql2/promise';

export const tagRepository = {
  /**
   * Obtiene todas las etiquetas de la base de datos.
   * @returns Una promesa que resuelve a un array de todas las Tag.
   */
  async findAll(): Promise<Tag[]> {
    const sql = `
      SELECT id, name
      FROM tags
      ORDER BY name ASC;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows as Tag[];
  },
};
