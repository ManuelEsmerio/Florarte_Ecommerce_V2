import { userRepository } from '@/repositories/userRepository';
import { mapDbUserToUser } from '@/mappers/userMapper';
import type { User, CreateUserDTO } from '@/lib/definitions';
import { DecodedIdToken } from 'firebase-admin/auth';

export const userService = {
  
    /**
   * Lógica de LOGIN: Solo busca al usuario. Si no existe, falla.
   */
  async loginUser(decodedToken: DecodedIdToken): Promise<User> {
    const { uid } = decodedToken;
    const dbUser = await userRepository.findByFirebaseUid(uid);
    
    if (!dbUser || dbUser.is_deleted) {
      throw new Error('Usuario no encontrado o inactivo en nuestra base de datos.');
    }

    return mapDbUserToUser(dbUser);
  },

  /**
   * Lógica de REGISTRO: Valida que no exista y crea.
   */
  async registerUser(decodedToken: DecodedIdToken): Promise<User> {
    const { uid, email, name } = decodedToken;
    if (!uid || !email) throw new Error('Token de Firebase inválido para registro.');

    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error(`El correo ${email} ya está registrado.`);
    }

    const userToCreate: CreateUserDTO = {
      firebase_uid: uid,
      email,
      name: name || email.split('@')[0] || 'Nuevo Usuario',
      password: 'managed_by_firebase',
      role: 'customer',
    };
    
    const newUserId = await userRepository.create(userToCreate);
    const newUser = await userRepository.findById(newUserId);
    if (!newUser) throw new Error('Fallo crítico al crear el usuario en la base de datos.');
    
    return mapDbUserToUser(newUser);
  },
};
