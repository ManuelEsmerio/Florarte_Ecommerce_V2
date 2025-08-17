
// src/services/userService.ts
import * as bcrypt from 'bcryptjs';
import * as userRepo from '@/repositories/userRepository';
import type { CreateUserDTO, User } from '@/lib/definitions';
import { splitFullName } from '@/lib/utils/string-utils';

// Definimos el tipo de dato que espera esta función
interface RegisterUserData {
  name: string;
  email: string;
  password: string;
}

export async function registerUser(data: RegisterUserData): Promise<User> {
    const { name, email, password } = data;

    const existingUser = await userRepo.findByEmail(email);
    if (existingUser) {
      throw new Error(`El correo electrónico '${email}' ya existe.`);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const { firstName, lastName } = splitFullName(name);
    
    // El tipo CreateUserDTO no incluye ID ni timestamps, es perfecto para la creación
    const userToCreate: CreateUserDTO = {
        first_name: firstName,
        last_name: lastName,
        email,
        password_hash: hashedPassword,
        role: 'customer',
        status: 'active', // 'active' por defecto para nuevos registros
        phone: null,
        profile_pic_url: null,
        firebase_uid: null,
    };

    const newUserId = await userRepo.create(userToCreate);
    
    const createdUser = await userRepo.findById(newUserId);
    if (!createdUser) {
        throw new Error('Falló la creación del usuario después de la inserción.');
    }

    return createdUser;
}
