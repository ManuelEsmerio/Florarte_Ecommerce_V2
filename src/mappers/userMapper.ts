import type { DbUser, User } from '@/lib/definitions';

export function mapDbUserToUser(row: DbUser): User {
  const { password, ...safeData } = row;

  return {
    ...safeData,
    id: row.id,
    dbId: row.id,
    uid: row.firebase_uid,
    name: row.name,
    profilePic: row.profile_pic_url,
  };
}