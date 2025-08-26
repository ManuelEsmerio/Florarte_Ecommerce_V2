// src/repositories/categoryRepository.ts
import db from '@/lib/db';
import type { ProductCategory as DbCategory } from '@/lib/definitions';
import type { RowDataPacket, ResultSetHeader, PoolConnection } from 'mysql2/promise';

export const categoryRepository = {
  /**
   * Obtiene todas las categorías principales (aquellas sin un padre).
   */
  async findMainCategories(): Promise<DbCategory[]> {
    const sql = `
      SELECT id, name, slug, prefix, description, image_url, parent_id 
      FROM categories 
      WHERE parent_id IS NULL
      ORDER BY FIELD(slug, 'arreglos', 'plantas', 'paquetes'), id
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows as DbCategory[];
  },

  /**
   * Obtiene todas las categorías de la base de datos.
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
  
  async findById(id: number): Promise<DbCategory | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM categories WHERE id = ?', [id]);
    return (rows[0] as DbCategory) || null;
  },

  async findByName(name: string): Promise<DbCategory | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM categories WHERE name = ?', [name]);
    return (rows[0] as DbCategory) || null;
  },

  async findBySlug(slug: string): Promise<DbCategory | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM categories WHERE slug = ?', [slug]);
    return (rows[0] as DbCategory) || null;
  },
  
  async create(connection: PoolConnection, data: Omit<DbCategory, 'id' | 'slug' | 'prefix'>): Promise<number> {
    const sql = 'CALL InsertCategory(?, ?, ?, ?)';
    const [result] = await connection.query<ResultSetHeader[]>(sql, [
        data.parent_id, 
        data.name, 
        data.description, 
        data.image_url
    ]);
    const resultSet = (result as any)[0] as RowDataPacket[];
    return resultSet[0].new_category_id;
  },
  
  async update(connection: PoolConnection, id: number, data: Partial<Omit<DbCategory, 'id' | 'slug' | 'prefix'>>): Promise<boolean> {
    const fields = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = Object.values(data);
    const sql = `UPDATE categories SET ${fields} WHERE id = ?`;
    const [result] = await connection.query<ResultSetHeader>(sql, [...values, id]);
    return result.affectedRows > 0;
  },
  
  async delete(connection: PoolConnection, id: number): Promise<boolean> {
    const [result] = await connection.query<ResultSetHeader>('DELETE FROM categories WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
  
  async hasProducts(id: number): Promise<boolean> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT COUNT(*) as count FROM products WHERE category_id = ?', [id]);
    return rows[0].count > 0;
  },
  
  async hasSubcategories(id: number): Promise<boolean> {
      const [rows] = await db.query<RowDataPacket[]>('SELECT COUNT(*) as count FROM categories WHERE parent_id = ?', [id]);
      return rows[0].count > 0;
  }
};
