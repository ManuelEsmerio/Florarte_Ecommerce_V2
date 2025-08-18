// src/repositories/userRepository.ts
import db from '@/lib/db';
import type { CreateUserDTO, DbUser, UpdateUserDTO, User } from '@/lib/definitions';
import { mapDbUserToUser } from '@/mappers/userMapper';
import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export async function findByEmail(email: string): Promise<User | null> {
  const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM users WHERE email = ? AND is_deleted = 0 LIMIT 1', [email]);
  if (rows.length === 0) return null;
  return mapDbUserToUser(rows[0] as DbUser);
}
      
export async function findById(id: number): Promise<User | null> {
  const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM users WHERE id = ? AND is_deleted = 0 LIMIT 1', [id]);
  if (rows.length === 0) return null;
  return mapDbUserToUser(rows[0] as DbUser);
}

export async function findByFirebaseUid(uid: string): Promise<User | null> {
  const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM users WHERE firebase_uid = ? AND is_deleted = 0 LIMIT 1', [uid]);
  if (rows.length === 0) return null;
  return mapDbUserToUser(rows[0] as DbUser);
}

export async function findByEmailWithPassword(email: string): Promise<DbUser | null> {
  const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM users WHERE email = ? AND is_deleted = 0 LIMIT 1', [email]);
  if (rows.length === 0) return null;
  return rows[0] as DbUser;
}
      
export async function create(userDto: CreateUserDTO): Promise<number> {
  const [result] = await db.query<ResultSetHeader>(
    'INSERT INTO users (name, email, firebase_uid, role) VALUES (?, ?, ?, ?)',
    [
      userDto.name,
      userDto.email,
      userDto.firebase_uid,
      userDto.role,
    ]
  );
  
  if (!result || typeof result.insertId !== 'number') {
    throw new Error('La inserción en la base de datos no devolvió un ID.');
  }
  
  return result.insertId;
}

export async function update(id: number, data: UpdateUserDTO): Promise<boolean> {
    if (Object.keys(data).length === 0) {
        return true; // No hay nada que actualizar
    }

    // Construye la consulta dinámicamente
    const fields = Object.keys(data);
    const values = Object.values(data);

    const setClause = fields.map(field => `${field} = ?`).join(', ');

    const query = `UPDATE users SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    
    values.push(id);

    const [result] = await db.query<ResultSetHeader>(query, values);

    // affectedRows será 1 si la actualización fue exitosa, 0 si no se encontró el usuario.
    return result.affectedRows > 0;
}
