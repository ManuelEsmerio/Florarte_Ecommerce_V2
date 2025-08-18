// src/services/userService.ts
import * as bcrypt from 'bcryptjs';
import * as userRepo from '@/repositories/userRepository';
import type { CreateUserDTO, UpdateUserDTO, User } from '@/lib/definitions';
import { mapDbUserToUser } from '@/mappers/userMapper';
import { saveProfilePicture } from '@/lib/utils/file-utils';
import { auth as adminAuth } from 'firebase-admin';

interface RegisterUserData {
  name: string;
  email: string;
  firebase_uid: string;
}

interface LoginUserData {
  email: string;
  password: string;
}

interface UpdateProfileData {
  name?: string;
  email?: string;
  phone?: string | null;
  profilePic?: string | null; // Aceptará base64
}

export enum UserRole {
  CUSTOMER = 'customer',
  ADMIN = 'admin',
  DELIVERY = 'delivery',
}

export async function findOrCreateUser(firebaseUid: string, email: string, name: string): Promise<User> {
    const existingUser = await userRepo.findByFirebaseUid(firebaseUid);
    if(existingUser) {
        return existingUser;
    }
    
    const newUser = await registerUser({ name, email, firebase_uid: firebaseUid });
    return newUser;
}

export async function registerUser(data: RegisterUserData): Promise<User> {
  const { name, email, firebase_uid } = data;

  const existingUser = await userRepo.findByEmail(email);
  if (existingUser) {
    throw new Error(`El correo electrónico '${email}' ya existe.`);
  }

  const userToCreate: CreateUserDTO = {
      name,
      email,
      role: 'customer',
      phone: null,
      profile_pic_url: null,
      firebase_uid,
  };

  const newUserId = await userRepo.create(userToCreate);
  
  // Set custom claims
  await adminAuth().setCustomUserClaims(firebase_uid, { dbId: newUserId, role: 'customer' });

  const createdUser = await userRepo.findById(newUserId);

  if (!createdUser) {
      throw new Error('Falló la creación del usuario después de la inserción.');
  }

  return createdUser;
}

export async function updateUser(id: number, data: UpdateProfileData): Promise<User> {
    const userToUpdate: UpdateUserDTO = {};
    const { profilePic, ...restOfData } = data;

    // 1. Validar si el email ya está en uso por otro usuario
    if (data.email) {
        const existingUser = await userRepo.findByEmail(data.email);
        if (existingUser && existingUser.id !== id) {
            throw new Error(`El correo electrónico '${data.email}' ya está en uso.`);
        }
        userToUpdate.email = data.email;
    }

    // 2. Procesar y guardar la imagen si se proporciona
    if (profilePic && profilePic.startsWith('data:image')) {
        try {
            const imageUrl = await saveProfilePicture(profilePic, id);
            userToUpdate.profile_pic_url = imageUrl;
        } catch (error) {
            console.error("Error al guardar la imagen de perfil:", error);
            throw new Error("No se pudo procesar la imagen de perfil.");
        }
    }

    // 3. Asignar el resto de los datos
    if (data.name) userToUpdate.name = data.name;
    if (data.phone) userToUpdate.phone = data.phone;

    // 4. Llamar al repositorio para actualizar la base de datos
    const success = await userRepo.update(id, userToUpdate);

    if (!success) {
        throw new Error('No se pudo actualizar el usuario.');
    }

    // 5. Devolver el usuario actualizado
    const updatedUser = await userRepo.findById(id);
    if (!updatedUser) {
        throw new Error('No se pudo encontrar el usuario después de la actualización.');
    }

    return updatedUser;
}

export async function changePassword(id: number, newPass: string): Promise<boolean> {
    const hashedPassword = await bcrypt.hash(newPass, 10);
    return await userRepo.update(id, { password: hashedPassword });
}
