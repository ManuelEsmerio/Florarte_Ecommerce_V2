import type { DbUser, User } from '@/lib/definitions';

export function mapDbUserToUser(row: DbUser): User {
  const { is_deleted, created_at, updated_at, ...safeData } = row;

  return {
    ...safeData,
    id: row.id,
    dbId: row.id, // Ensure dbId is also populated
    uid: row.firebase_uid,
    name: row.name,
    profilePic: row.profile_pic_url,
    phone: row.phone,
    role: row.role,
    loyalty_points: row.loyalty_points,
  };
}
