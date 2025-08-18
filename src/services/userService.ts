import { userRepository } from '@/repositories/userRepository';
import { mapDbUserToUser } from '@/mappers/userMapper';
import type { User, CreateUserDTO } from '@/lib/definitions';
import { DecodedIdToken } from 'firebase-admin/auth';

export const userService = {
  /**
   * Lógica central de "Find or Create" para la sincronización.
   * Es la única función que interactúa con el repositorio para autenticación.
   */
  async syncUser(decodedToken: DecodedIdToken): Promise<User> {
    const { uid, email, name: tokenName } = decodedToken;
    if (!uid || !email) {
      throw new Error('El token de Firebase es inválido.');
    }

    // 1. Intentar encontrar al usuario por su UID.
    let dbUser = await userRepository.findByFirebaseUid(uid);
    if (dbUser) {
      return mapDbUserToUser(dbUser);
    }
    
    // 2. Si no se encuentra, lo creamos.
    const userToCreate: CreateUserDTO = {
      firebase_uid: uid,
      email,
      // Usamos el 'displayName' del token de Firebase, o un fallback.
      name: tokenName || email.split('@')[0] || 'Nuevo Usuario',
      password: 'managed_by_firebase', 
      role: 'customer',
    };

    const newUserId = await userRepository.create(userToCreate);
    const newUser = await userRepository.findById(newUserId);

    if (!newUser) {
      throw new Error('Fallo crítico: No se pudo encontrar al usuario recién creado.');
    }

    return mapDbUserToUser(newUser);
  }
};
