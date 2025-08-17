
// src/repositories/userRepository.ts
import db from '@/lib/db';
import type { CreateUserDTO, DbUser, User } from '@/lib/definitions';
import { mapDbUserToUser } from '@/mappers/userMapper';

export async function findByEmail(email: string): Promise<User | null> {
  const [rows] = await db.query<DbUser[]>('SELECT * FROM users WHERE email = ?', [email]);
  if (rows.length === 0) return null;
  return mapDbUserToUser(rows[0]);
}

export async function findById(id: number): Promise<User | null> {
  const [rows] = await db.query<DbUser[]>('SELECT * FROM users WHERE id = ?', [id]);
  if (rows.length === 0) return null;
  return mapDbUserToUser(rows[0]);
}

export async function create(userDto: CreateUserDTO): Promise<number> {
  const [result] = await db.query(
    `INSERT INTO users (first_name, last_name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?, ?)`,
    [
      userDto.first_name,
      userDto.last_name,
      userDto.email,
      userDto.password_hash,
      userDto.role,
      userDto.status,
    ]
  );
  
  // Aserción de tipo para acceder a insertId
  const insertResult = result as { insertId: number };
  if (!insertResult || typeof insertResult.insertId !== 'number') {
    throw new Error('La inserción en la base de datos no devolvió un ID.');
  }

  return insertResult.insertId;
}
