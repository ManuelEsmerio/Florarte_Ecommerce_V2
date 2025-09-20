// src/repositories/occasionRepository.ts
import db from '@/lib/db';
import type { Occasion } from '@/lib/definitions';
import type { RowDataPacket, ResultSetHeader, PoolConnection } from 'mysql2/promise';

export const occasionRepository = {
  /**
   * Obtiene todas las ocasiones de la base de datos.
   * @returns Una promesa que resuelve a un array de todas las Occasion.
   */
  async findAll(): Promise<Occasion[]> {
    const sql = `
      SELECT id, name, slug, description, image_url, show_on_home
      FROM occasions
      WHERE is_deleted = 0
      ORDER BY name ASC;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows as Occasion[];
  },

  async findById(id: number): Promise<Occasion | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM occasions WHERE id = ?', [id]);
    return (rows[0] as Occasion) || null;
  },

  async findBySlug(slug: string): Promise<Occasion | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM occasions WHERE slug = ?', [slug]);
    return (rows[0] as Occasion) || null;
  },
  
  async create(connection: PoolConnection, data: Omit<Occasion, 'id'>): Promise<number> {
    const sql = 'INSERT INTO occasions (name, slug, description, image_url, show_on_home) VALUES (?, ?, ?, ?, ?)';
    const [result] = await connection.query<ResultSetHeader>(sql, [data.name, data.slug, data.description, data.image_url, data.show_on_home ? 1 : 0]);
    return result.insertId;
  },
  
  async update(connection: PoolConnection, id: number, data: Partial<Omit<Occasion, 'id'>>): Promise<boolean> {
    const fields = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = Object.values(data);
    const sql = `UPDATE occasions SET ${fields} WHERE id = ?`;
    const [result] = await connection.query<ResultSetHeader>(sql, [...values, id]);
    return result.affectedRows > 0;
  },
  
  async delete(connection: PoolConnection, id: number): Promise<boolean> {
    const [result] = await connection.query<ResultSetHeader>('UPDATE occasions SET is_deleted = 1, deleted_at = NOW() WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
  
  async hasProducts(id: number): Promise<boolean> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT COUNT(*) as count FROM product_occasions WHERE occasion_id = ?', [id]);
    return rows[0].count > 0;
  },
};
