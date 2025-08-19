// src/services/userService.ts
import { userRepository } from '@/repositories/userRepository';
import { orderRepository } from '@/repositories/orderRepository';
import { mapDbUserToUser } from '@/mappers/userMapper';
import type { User, CreateUserDTO, UpdateUserDTO } from '@/lib/definitions';
import { DecodedIdToken, getAuth } from 'firebase-admin/auth';
import { saveProfilePicture } from '@/utils/file-utils';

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
    const { uid, email, name, picture } = decodedToken;
    if (!uid || !email) throw new Error('Token de Firebase inválido para registro.');

    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error(`El correo ${email} ya está registrado.`);
    }

    const userToCreate: CreateUserDTO = {
      firebase_uid: uid,
      email,
      name: name || email.split('@')[0] || 'Nuevo Usuario',
      role: 'customer',
    };
    
    const newUserId = await userRepository.create(userToCreate);
    const newUser = await userRepository.findById(newUserId);
    if (!newUser) throw new Error('Fallo crítico al crear el usuario en la base de datos.');
    
    const userWithPic = { ...newUser, profile_pic_url: picture || null };
    return mapDbUserToUser(userWithPic);
  },
  
  /**
   * Obtiene un usuario por su ID de la base de datos.
   */
  async getUserById(id: number): Promise<User | null> {
    const dbUser = await userRepository.findById(id);
    if (!dbUser) return null;
    
    const addresses = await userRepository.findAddressesByUserId(id);
    const user = mapDbUserToUser(dbUser);
    user.addresses = addresses;
    
    return user;
  },

  /**
   * Actualiza la información de un usuario.
   */
  async updateUser(userId: number, data: UpdateUserDTO): Promise<User> {
    const user = await userRepository.findById(userId);
    if (!user) throw new Error("Usuario no encontrado.");

    if (data.email && data.email !== user.email) {
      const existing = await userRepository.findByEmail(data.email);
      if (existing && existing.id !== userId) {
        throw new Error("El correo electrónico ya está en uso por otra cuenta.");
      }
      await getAuth().updateUser(user.firebase_uid, { email: data.email });
    }

    let profilePicUrl: string | undefined = undefined;
    if (data.profilePic && data.profilePic.startsWith('data:image')) {
      profilePicUrl = await saveProfilePicture(data.profilePic, userId);
    }
    
    const dataToUpdate: Partial<any> = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      profile_pic_url: profilePicUrl,
    };

    Object.keys(dataToUpdate).forEach(key => dataToUpdate[key as keyof typeof dataToUpdate] === undefined && delete dataToUpdate[key as keyof typeof dataToUpdate]);
    
    if (Object.keys(dataToUpdate).length > 0) {
      await userRepository.update(userId, dataToUpdate);
    }

    const updatedUser = await this.getUserById(userId);
    if(!updatedUser) throw new Error("No se pudo obtener el usuario actualizado.");
    
    return updatedUser;
  },

  /**
   * Realiza un borrado lógico de la cuenta de usuario.
   */
  async deleteUser(userId: number): Promise<void> {
    const activeOrders = await orderRepository.findActiveOrdersByUserId(userId);
    if (activeOrders.length > 0) {
      throw new Error("No puedes eliminar tu cuenta porque tienes pedidos en proceso. Por favor, contacta a soporte.");
    }
    
    await userRepository.softDelete(userId);
  },

  /**
   * Cambia la contraseña de un usuario en la base de datos (si se almacena localmente).
   */
  async changePassword(userId: number, newPasswordHash: string): Promise<boolean> {
    await userRepository.update(userId, { password: newPasswordHash });
    return true;
  },
};
