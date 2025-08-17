
// src/mappers/userMapper.ts
import type { DbUser, User } from '@/lib/definitions';

/**
 * Mapea una fila de la tabla `users` de la base de datos a un objeto `User` de la aplicación.
 * @param row El objeto de fila de la base de datos.
 * @returns Un objeto `User` formateado.
 */
export function mapDbUserToUser(row: DbUser): User {
  return {
    id: row.id,
    firebaseUid: row.firebase_uid,
    name: `${row.first_name} ${row.last_name || ''}`.trim(),
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    profilePic: row.profile_pic_url,
    // Las direcciones y otros datos relacionados se cargan por separado si es necesario
  };
}
