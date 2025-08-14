import db from '../lib/db'
import { User, CreateUserDTO } from '../types/user'
import { mapDbUser } from '../mappers/userMapper'

// Obtener todos los usuarios
export async function findAll(): Promise<User[]> {
  const [rows] = await db.query('SELECT * FROM users')
  return (rows as any[]).map(mapDbUser)
}

// Obtener usuario por ID
export async function findById(id: number): Promise<User | null> {
  const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id])
  if ((rows as any[]).length === 0) return null
  return mapDbUser((rows as any[])[0])
}

// Crear usuario
export async function create(user: CreateUserDTO): Promise<User> {
  const [result] = await db.query(
    `INSERT INTO users 
    (firebase_uid, first_name, last_name, email, phone, role, status) 
    VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      user.firebaseUid,
      user.firstName,
      user.lastName,
      user.email,
      user.phone,
      user.role,
      user.status
    ]
  )

  const insertedId = (result as any).insertId
  const createdUser = await findById(insertedId)
  if (!createdUser) throw new Error('User creation failed')
  return createdUser
}
