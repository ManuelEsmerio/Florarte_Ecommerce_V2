
// src/services/userService.ts
import * as bcrypt from 'bcryptjs';
import * as userRepo from '@/repositories/userRepository';
import type { CreateUserDTO, User } from '@/lib/definitions';
import { mapDbUserToUser } from '@/mappers/userMapper';

// Definimos el tipo de dato que espera esta función
interface RegisterUserData {
  name: string;
  email: string;
  password: string;
}

interface LoginUserData {
  email: string;
  password: string;
}

export enum UserRole {
  CUSTOMER = 'customer',
  ADMIN = 'admin',
  DELIVERY = 'delivery',
}

export async function loginUser(data: LoginUserData): Promise<User> {
  const { email, password } = data;

  const userWithPassword  = await userRepo.findByEmailWithPassword(email);

  if (!userWithPassword  || !userWithPassword.password) {
    throw new Error('No se encontró una cuenta asociada a este correo electrónico.');
  }

  if(userWithPassword.role === UserRole.DELIVERY){
    throw new Error('Tu rol actual no permite iniciar sesión en esta plataforma.');
  }

  // 2. Comparamos la contraseña con el hash que obtuvimos.
  const isPasswordCorrect = await bcrypt.compare(password, userWithPassword.password);

  if (!isPasswordCorrect) {
    throw new Error('La contraseña ingresada es incorrecta.');
  }

  return mapDbUserToUser(userWithPassword);    
}

export async function registerUser(data: { name: string; email: string; password: string }): Promise<User> {

  const { name, email, password } = data;

  const existingUser = await userRepo.findByEmail(email);
  if (existingUser) {
    throw new Error(`El correo electrónico '${email}' ya existe.`);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  
  // El tipo CreateUserDTO no incluye ID ni timestamps, es perfecto para la creación
  const userToCreate: CreateUserDTO = {
      name,
      email,
      password: hashedPassword,
      role: 'customer',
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
