import type { DbUser, User } from '@/lib/definitions';

/**
 * Mapea una fila de la tabla `users` (DbUser) a un objeto `User` limpio
 * para ser usado en el frontend de la aplicación.
 * @param row - El objeto DbUser que viene del repositorio de la base de datos.
 * @returns Un objeto User con la estructura esperada por la aplicación.
 */
export function mapDbUserToUser(row: DbUser): User {
  // Excluimos campos que no queremos exponer directamente o que ya se han mapeado.
  const { is_deleted, created_at, updated_at, ...safeData } = row;

  return {
    ...safeData,
    id: row.id,
    dbId: row.id,
    uid: row.firebase_uid,
    name: row.name,
    // La URL de la foto de perfil se genera como una URL firmada en la capa de servicio,
    // por lo que aquí la inicializamos como nula y el servicio se encargará de llenarla.
    profilePic: row.profile_pic_url || null,
    phone: row.phone,
    role: row.role,
    loyalty_points: row.loyalty_points,
  };
}
