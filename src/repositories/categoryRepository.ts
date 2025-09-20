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
      SELECT id, name, slug, prefix, description, image_url, parent_id, show_on_home 
      FROM categories 
      WHERE parent_id IS NULL AND is_deleted = 0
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
      SELECT id, name, slug, prefix, description, image_url, parent_id, show_on_home
      FROM categories
      WHERE is_deleted = 0
      ORDER BY parent_id, id;
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql);
    return rows as DbCategory[];
  },
  
  async findById(id: number): Promise<DbCategory | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM categories WHERE id = ? AND is_deleted = 0', [id]);
    return (rows[0] as DbCategory) || null;
  },
  
  async findBySlug(slug: string): Promise<DbCategory | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM categories WHERE slug = ? AND is_deleted = 0', [slug]);
    return (rows[0] as DbCategory) || null;
  },

  async findByName(name: string): Promise<DbCategory | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM categories WHERE name = ? AND is_deleted = 0', [name]);
    return (rows[0] as DbCategory) || null;
  },
  
  async create(connection: PoolConnection, data: any): Promise<number> {
    const sql = 'CALL sp_Category_Create(?, ?, ?, ?, ?, ?, @new_id)';
    await connection.query(sql, [
        data.parent_id, 
        data.name, 
        null, // slug_opt, se genera en el SP
        data.description, 
        data.image_url,
        data.show_on_home ? 1 : 0
    ]);
    const [[{ new_id }]] = await connection.query('SELECT @new_id as new_id');
    return new_id as number;
  },
  
  async update(connection: PoolConnection, id: number, data: any): Promise<boolean> {
    const sql = 'CALL sp_Category_Update(?, ?, ?, ?, ?, ?, ?)';
    const [result] = await connection.query<ResultSetHeader>(sql, [
      id,
      data.parent_id,
      data.name,
      '', // slug_opt, se regenera desde el nombre
      data.description,
      data.image_url,
      data.show_on_home ? 1 : 0
    ]);
    return result.affectedRows > 0;
  },
  
  async delete(connection: PoolConnection, id: number): Promise<boolean> {
    const [result] = await connection.query<ResultSetHeader>('UPDATE categories SET is_deleted = 1, deleted_at = NOW() WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
  
  async hasProducts(id: number): Promise<boolean> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT COUNT(*) as count FROM products WHERE category_id = ? AND is_deleted = 0', [id]);
    return rows[0].count > 0;
  },
  
  async hasSubcategories(id: number): Promise<boolean> {
      const [rows] = await db.query<RowDataPacket[]>('SELECT COUNT(*) as count FROM categories WHERE parent_id = ? AND is_deleted = 0', [id]);
      return rows[0].count > 0;
  }
};
