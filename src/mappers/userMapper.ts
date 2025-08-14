import { User } from '../types/user'

// Filas de DB (tal como las devuelve MySQL)
interface DbUser {
  id: number
  firebase_uid: string | null
  first_name: string
  last_name: string | null
  email: string
  phone: string | null
  role: 'customer' | 'admin' | 'delivery'
  status: number
  created_at: Date
  updated_at: Date | null
}

export function mapDbUser(row: DbUser): User {
  return {
    id: row.id,
    firebaseUid: row.firebase_uid,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }
}
