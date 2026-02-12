// src/repositories/categoryRepository.ts
import db from '@/lib/db';
import type { ProductCategory as DbCategory } from '@/lib/definitions';
import type { RowDataPacket, ResultSetHeader, PoolConnection } from 'mysql2/promise';

export const categoryRepository = {
  async findAll(): Promise<DbCategory[]> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM categories WHERE is_deleted = 0 ORDER BY name ASC');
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
    const [result] = await connection.query<ResultSetHeader>('INSERT INTO categories SET ?', [data]);
    return result.insertId;
  },

  async update(connection: PoolConnection, id: number, data: any): Promise<boolean> {
    const [result] = await connection.query<ResultSetHeader>('UPDATE categories SET ? WHERE id = ?', [data, id]);
    return result.affectedRows > 0;
  },
  
  async delete(connection: PoolConnection, id: number): Promise<boolean> {
    const [result] = await connection.query<ResultSetHeader>('UPDATE categories SET is_deleted = 1, deleted_at = NOW() WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  async hasProducts(id: number): Promise<boolean> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT id FROM products WHERE category_id = ? AND is_deleted = 0 LIMIT 1', [id]);
    return rows.length > 0;
  },

  async hasSubcategories(id: number): Promise<boolean> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT id FROM categories WHERE parent_id = ? AND is_deleted = 0 LIMIT 1', [id]);
    return rows.length > 0;
  },
};
