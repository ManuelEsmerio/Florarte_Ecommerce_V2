// Interfaz principal para el dominio de la aplicación
export interface User {
    id: number
    firebaseUid: string | null
    firstName: string
    lastName: string | null
    email: string
    phone: string | null
    role: 'customer' | 'admin' | 'delivery'
    status: number
    createdAt: Date
    updatedAt: Date | null
  }
  
  // DTO para creación de usuario (no incluye id ni timestamps)
  export type CreateUserDTO = Omit<User, 'id' | 'createdAt' | 'updatedAt'>
  
  // DTO para actualización de usuario (parcial)
  export type UpdateUserDTO = Partial<Omit<User, 'id' | 'createdAt' | 'updatedAt'>>
  