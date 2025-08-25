// src/repositories/tagRepository.ts
import db from '@/lib/db';
import type { Tag } from '@/lib/definitions';
import type { RowDataPacket, ResultSetHeader, PoolConnection } from 'mysql2/promise';

export const tagRepository = {
  /**
   * Obtiene todas las etiquetas de la base de datos.
   */
  async findAll(): Promise<Tag[]> {
    const sql = `SELECT id, name FROM tags ORDER BY name ASC;`;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows as Tag[];
  },

  async findById(id: number): Promise<Tag | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM tags WHERE id = ?', [id]);
    return (rows[0] as Tag) || null;
  },

  async findByName(name: string): Promise<Tag | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM tags WHERE name = ?', [name]);
    return (rows[0] as Tag) || null;
  },
  
  async create(data: Omit<Tag, 'id'>, connection: PoolConnection): Promise<number> {
    const sql = 'INSERT INTO tags (name) VALUES (?)';
    const [result] = await connection.query<ResultSetHeader>(sql, [data.name]);
    return result.insertId;
  },
  
  async update(id: number, data: Partial<Omit<Tag, 'id'>>, connection: PoolConnection): Promise<boolean> {
    const sql = `UPDATE tags SET name = ? WHERE id = ?`;
    const [result] = await connection.query<ResultSetHeader>(sql, [data.name, id]);
    return result.affectedRows > 0;
  },
  
  async delete(id: number, connection: PoolConnection): Promise<boolean> {
    const [result] = await connection.query<ResultSetHeader>('DELETE FROM tags WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
  
  async hasProducts(id: number): Promise<boolean> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT COUNT(*) as count FROM product_tags WHERE tag_id = ?', [id]);
    return rows[0].count > 0;
  },
};
