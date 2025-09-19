// src/mappers/userMapper.ts
import type { DbUser, User } from '@/lib/definitions';
import { getPublicUrlForPath } from '@/utils/file-utils';

/**
 * Mapea una fila de la tabla `users` (DbUser) a un objeto `User` limpio
 * para ser usado en el frontend de la aplicación.
 * @param row - El objeto DbUser que viene del repositorio de la base de datos.
 * @returns Un objeto User con la estructura esperada por la aplicación.
 */
export function mapDbUserToUser(row: DbUser): User {
  const { updated_at, ...safeData } = row;

  return {
    id: row.id,
    uid: row.firebase_uid,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    profilePic: row.profile_pic_url ? getPublicUrlForPath(row.profile_pic_url) : undefined,
    loyalty_points: row.loyalty_points,
    is_deleted: !!row.is_deleted,
    created_at: new Date(row.created_at).toISOString(),
  };
}
