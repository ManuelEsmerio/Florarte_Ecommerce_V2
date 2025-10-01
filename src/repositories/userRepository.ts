// src/repositories/userRepository.ts
import db from '@/lib/db';
import type { DbUser, CreateUserDTO, UpdateUserDTO, Address } from '@/lib/definitions';
import type { RowDataPacket, ResultSetHeader, PoolConnection } from 'mysql2/promise';

const userTableColumns = ['name', 'email', 'phone', 'profile_pic_url', 'role'];

export const userRepository = {

  async findAllForAdmin(filters: { status: 'active' | 'deleted' | 'all', searchTerm: string, roles: string[], from?: string, to?: string }): Promise<DbUser[]> {
    let sql = 'SELECT * FROM users';
    const params: (string | number | string[])[] = [];

    const conditions: string[] = [];
    if (filters.status === 'active') {
        conditions.push('is_deleted = 0');
    } else if (filters.status === 'deleted') {
        conditions.push('is_deleted = 1');
    }
    
    if (filters.searchTerm) {
        conditions.push('(name LIKE ? OR email LIKE ?)');
        params.push(`%${filters.searchTerm}%`, `%${filters.searchTerm}%`);
    }

    if (filters.roles.length > 0) {
        conditions.push('role IN (?)');
        params.push(filters.roles);
    }
    
    if (filters.from) {
        conditions.push('created_at >= ?');
        params.push(filters.from);
    }
    if (filters.to) {
        conditions.push('created_at <= ?');
        params.push(filters.to);
    }

    if (conditions.length > 0) {
        sql += ` WHERE ${conditions.join(' AND ')}`;
    }

    sql += ' ORDER BY created_at DESC';

    const [rows] = await db.query<RowDataPacket[]>(sql, params);
    return rows as DbUser[];
  },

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
      SELECT 
        id,
        address_name as alias,
        recipient_name AS recipientName,
        recipient_phone AS phone,
        street_name AS streetName,
        street_number AS streetNumber,
        interior_number AS interiorNumber,
        neighborhood,
        city,
        state,
        postal_code AS postalCode,
        address_type as addressType,
        reference_notes
      FROM addresses
      WHERE user_id = ?
      AND is_deleted = 0
      ORDER BY id DESC
    `;
  
    const [rows] = await db.query<RowDataPacket[]>(sql, [userId]);
    return rows as Address[];
  },

  async create(connection: PoolConnection, data: CreateUserDTO): Promise<number> {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const placeholders = Array(values.length).fill('?').join(', ');
    const sql = `INSERT INTO users (${columns.join(', ')}) VALUES (${placeholders})`;
    const [result] = await connection.query<ResultSetHeader>(sql, values);
    return result.insertId;
  },

  async update(connection: PoolConnection, id: number, data: Partial<Omit<UpdateUserDTO, 'profilePic'>> & { profile_pic_url?: string | null, role?: string }): Promise<void> {
    const validData: { [key: string]: any } = {};

    for (const key of userTableColumns) {
        if (data.hasOwnProperty(key)) {
            validData[key] = data[key as keyof typeof data];
        }
    }
    
    const fields = Object.keys(validData);
    const values = Object.values(validData);

    if (fields.length === 0) return;

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const sql = `UPDATE users SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    await connection.query(sql, [...values, id]);
  },
  
  async softDelete(connection: PoolConnection, id: number): Promise<void> {
    const sql = 'UPDATE users SET is_deleted = 1, deleted_at = CURRENT_TIMESTAMP, email = CONCAT(email, "_del_", id), firebase_uid = NULL WHERE id = ?';
    await connection.query(sql, [id]);
  },
};
