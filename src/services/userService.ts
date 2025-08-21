
// src/services/userService.ts
import { userRepository } from '@/repositories/userRepository';
import { orderRepository } from '@/repositories/orderRepository';
import { mapDbUserToUser } from '@/mappers/userMapper';
import type { User, CreateUserDTO, UpdateUserDTO } from '@/lib/definitions';
import { DecodedIdToken, getAuth } from 'firebase-admin/auth';
import { getPublicUrlForPath, saveProfilePicture } from '@/utils/file-utils';

export const userService = {
  
  /**
   * Obtiene todos los usuarios para el panel de administración, aplicando filtros.
   */
  async getAllUsersForAdmin(filters: { status: 'active' | 'deleted' | 'all', searchTerm: string }): Promise<User[]> {
    const dbUsers = await userRepository.findAllForAdmin(filters);
    const users = dbUsers.map(mapDbUserToUser);
    return users;
  },

  /**
   * Lógica de LOGIN: Solo busca al usuario. Si no existe, falla.
   */
  async loginUser(decodedToken: DecodedIdToken): Promise<User> {
    const { uid } = decodedToken;
    const dbUser = await userRepository.findByFirebaseUid(uid);
    
    if (!dbUser || dbUser.is_deleted) {
      throw new Error('Usuario no encontrado o inactivo en nuestra base de datos.');
    }

    const user = mapDbUserToUser(dbUser);
    
    // Si hay una ruta de imagen de perfil, generamos una URL firmada.
    if(user.profilePic) {
      user.profilePic = getPublicUrlForPath(user.profilePic);
    }
    return user;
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
      profile_pic_url: null, // Se establece a null, la subida de foto es una acción posterior
    };
    
    const newUserId = await userRepository.create(userToCreate);
    const newUser = await userRepository.findById(newUserId);
    if (!newUser) throw new Error('Fallo crítico al crear el usuario en la base de datos.');
    
    return mapDbUserToUser(newUser);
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
    
    // Si hay una ruta de imagen de perfil, generamos una URL firmada.
    if(user.profilePic) {
      user.profilePic = getPublicUrlForPath(user.profilePic);
    }
    
    return user;
  },

  /**
   * Actualiza la información de un usuario, incluyendo la foto de perfil.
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

    let publicProfileUrl: string | undefined = undefined;
    if (data.profilePic && data.profilePic.startsWith('data:image')) {
      publicProfileUrl = await saveProfilePicture(data.profilePic, userId);
    }
    
    const dataToUpdate: Partial<UpdateUserDTO & { profile_pic_url?: string }> = {
      name: data.name,
      email: data.email,
      phone: data.phone,
    };

    if (publicProfileUrl) {
      dataToUpdate.profile_pic_url = publicProfileUrl;
    }
    
    // Remove undefined fields before updating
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
    
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error("Usuario no encontrado para eliminar.");
    }

    await getAuth().updateUser(user.firebase_uid, { disabled: true });
    await userRepository.softDelete(userId);
  },

  /**
   * Cambia la contraseña de un usuario en Firebase.
   */
  async changePassword(firebaseUid: string, newPass: string): Promise<boolean> {
    try {
        await getAuth().updateUser(firebaseUid, {
            password: newPass
        });
        return true;
    } catch(error: any) {
        console.error("Error al cambiar la contraseña en Firebase:", error);
        if(error.code === 'auth/weak-password') {
            throw new Error('La nueva contraseña es demasiado débil.');
        }
        throw new Error('No se pudo cambiar la contraseña en Firebase.');
    }
  },
};
