// src/repositories/userRepository.ts
import db from '@/lib/db';
import type { CreateUserDTO, DbUser, User } from '@/lib/definitions';
import { mapDbUserToUser } from '@/mappers/userMapper';
import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise'; // <-- 1. Importamos los tipos correctos

export async function findByEmail(email: string): Promise<User | null> {
  // CORRECCIÓN: Le decimos a db.query que espere el tipo genérico de la librería.
  const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM users WHERE email = ? AND is_deleted = 0 LIMIT 1', [email]);
  if (rows.length === 0) return null;
  // TypeScript ahora sabe que rows[0] es un RowDataPacket, lo casteamos a DbUser.
  return mapDbUserToUser(rows[0] as DbUser);
}
      
export async function findById(id: number): Promise<User | null> {
  const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM users WHERE id = ? AND is_deleted = 0 LIMIT 1', [id]);
  if (rows.length === 0) return null;
  return mapDbUserToUser(rows[0] as DbUser);
}

export async function findByEmailWithPassword(email: string): Promise<DbUser | null> {
  const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM users WHERE email = ? AND is_deleted = 0 LIMIT 1', [email]);
  if (rows.length === 0) return null;
  return rows[0] as DbUser;
}
      
export async function create(userDto: CreateUserDTO): Promise<number> {
  // CORRECCIÓN: Para un INSERT, el resultado es un ResultSetHeader.
  const [result] = await db.query<ResultSetHeader>(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    [
      userDto.name,
      userDto.email,
      userDto.password,
      userDto.role,
    ]
  );
  
  // Ahora TypeScript sabe que 'result' tiene la propiedad 'insertId'.
  if (!result || typeof result.insertId !== 'number') {
    throw new Error('La inserción en la base de datos no devolvió un ID.');
  }
  
  return result.insertId;
}
