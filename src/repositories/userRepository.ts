// src/repositories/userRepository.ts
import db from '@/lib/db';
import type { DbUser, CreateUserDTO, UpdateUserDTO, Address } from '@/lib/definitions';
import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export const userRepository = {
  async findByFirebaseUid(uid: string): Promise<DbUser | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM users WHERE firebase_uid = ? AND is_deleted = 0 LIMIT 1', [uid]);
    return (rows[0] as DbUser) || null;
  },

  async findByEmail(email: string): Promise<DbUser | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM users WHERE email = ? AND is_deleted = 0 LIMIT 1', [email]);
    return (rows[0] as DbUser) || null;
  },
  
  async findById(id: number): Promise<DbUser | null> {
    const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM users WHERE id = ? AND is_deleted = 0 LIMIT 1', [id]);
    return (rows[0] as DbUser) || null;
  },

  async findAddressesByUserId(userId: number): Promise<Address[]> {
    const sql = `
      SELECT id, address_name as addressName, recipient_name as recipientName, recipient_phone, street_name as streetName, 
             street_number as streetNumber, interior_number as interiorNumber, neighborhood, 
             city, state, postal_code as postalCode, address_type as addressType, reference_notes
      FROM addresses 
      WHERE user_id = ?
      ORDER BY id DESC
    `;
    const [rows] = await db.query<RowDataPacket[]>(sql, [userId]);
    return rows as Address[];
  },

  async create(data: Omit<CreateUserDTO, 'password'>): Promise<number> {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const placeholders = Array(values.length).fill('?').join(', ');
    const sql = `INSERT INTO users (${columns.join(', ')}) VALUES (${placeholders})`;
    const [result] = await db.query<ResultSetHeader>(sql, values);
    return result.insertId;
  },

  async update(id: number, data: Partial<Omit<UpdateUserDTO, 'profilePic' | 'password'>> & { profile_pic_url?: string, password?: string }): Promise<void> {
    const fields = Object.keys(data);
    const values = Object.values(data);
    if (fields.length === 0) return;

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const sql = `UPDATE users SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    await db.query(sql, [...values, id]);
  },
  
  async softDelete(id: number): Promise<void> {
    const sql = `UPDATE users SET is_deleted = 1, email = CONCAT(email, '_del_${id}'), firebase_uid = NULL WHERE id = ?`;
    await db.query(sql, [id]);
  },
};
