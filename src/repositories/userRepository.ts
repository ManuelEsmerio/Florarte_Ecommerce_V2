import db from '@/lib/db';
import type { DbUser, CreateUserDTO, UpdateUserDTO } from '@/lib/definitions';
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

  async create(data: CreateUserDTO): Promise<number> {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const sql = `INSERT INTO users (${columns.join(', ')}) VALUES (${Array(values.length).fill('?').join(', ')})`;
    const [result] = await db.query<ResultSetHeader>(sql, values);
    return result.insertId;
  },

  async update(id: number, data: Partial<UpdateUserDTO>): Promise<void> {
    const fields = Object.keys(data);
    const values = Object.values(data);
    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const sql = `UPDATE users SET ${setClause} WHERE id = ?`;
    await db.query(sql, [...values, id]);
  },
};
