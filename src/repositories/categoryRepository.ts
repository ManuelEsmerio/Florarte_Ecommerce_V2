
// src/repositories/categoryRepository.ts
import db from '@/lib/db';
import type { ProductCategory as DbCategory } from '@/lib/definitions';
import type { RowDataPacket } from 'mysql2/promise';

export const categoryRepository = {
  /**
   * Obtiene todas las categorías principales (aquellas sin un padre).
   * @returns Una promesa que resuelve a un array de DbCategory.
   */
  async findMainCategories(): Promise<DbCategory[]> {
    const sql = `
      SELECT id, name, slug, prefix, description, image_url, parent_id 
      FROM categories 
      WHERE parent_id IS NULL AND slug != 'complemento'
      ORDER BY FIELD(slug, 'arreglos', 'plantas', 'paquetes'), id
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows as DbCategory[];
  },

  /**
   * Obtiene todas las categorías de la base de datos.
   * @returns Una promesa que resuelve a un array de todas las DbCategory.
   */
  async findAll(): Promise<DbCategory[]> {
    const sql = `
      SELECT id, name, slug, prefix, description, image_url, parent_id 
      FROM categories
      ORDER BY parent_id, id;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows as DbCategory[];
  },
};
