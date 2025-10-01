// src/mappers/userMapper.ts
import type { DbUser, User, Address } from '@/lib/definitions';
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


export function mapDbAddressToAddress(row: any): Address {
  return {
    id: row.id,
    user_id: row.user_id,
    alias: row.address_name,
    recipientName: row.recipient_name,
    phone: row.recipient_phone,
    streetName: row.street_name,
    streetNumber: row.street_number,
    interiorNumber: row.interior_number,
    neighborhood: row.neighborhood,
    city: row.city,
    state: row.state,
    postalCode: row.postal_code,
    addressType: row.address_type,
    reference_notes: row.reference_notes,
  }
}
