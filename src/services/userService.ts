
// src/services/userService.ts
import { userRepository } from '@/repositories/userRepository';
import { addressRepository } from '@/repositories/addressRepository';
import { mapDbUserToUser } from '@/mappers/userMapper';
import type { User, CreateUserDTO, UpdateUserDTO, Address } from '@/lib/definitions';
import { DecodedIdToken, getAuth } from 'firebase-admin/auth';
import { getPublicUrlForPath, saveProfilePicture } from '@/utils/file-utils';
import { dbWithAudit } from '@/lib/db';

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
    
    if(user.profilePic) {
      user.profilePic = getPublicUrlForPath(user.profilePic);
    }
    return user;
  },

  /**
   * Lógica de REGISTRO: Valida que no exista y crea.
   */
  async registerUser(decodedToken: DecodedIdToken, nameFromForm?: string): Promise<User> {
    const { uid, email, name, picture } = decodedToken;
    if (!uid || !email) throw new Error('Token de Firebase inválido para registro.');

    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error(`El correo ${email} ya está registrado.`);
    }

    const userToCreate: CreateUserDTO = {
      firebase_uid: uid,
      email,
      name: nameFromForm || name || email.split('@')[0] || 'Nuevo Usuario',
      role: 'customer',
      profile_pic_url: null,
    };
    
    const newUserId = await dbWithAudit(0, conn => // 0 for system/self-registration
      userRepository.create(conn, userToCreate)
    );
    const newUser = await userRepository.findById(newUserId);
    if (!newUser) throw new Error('Fallo crítico al crear el usuario en la base de datos.');
    
    return mapDbUserToUser(newUser);
  },

  /**
   * Crea un nuevo usuario desde el panel de administración.
   */
  async createUserByAdmin(data: any, creatorId: number): Promise<User> {
    const { email, password, name, role } = data;

    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
        throw new Error(`El correo ${email} ya está en uso.`);
    }

    const firebaseUser = await getAuth().createUser({
      email,
      password,
      displayName: name,
    });

    const userToCreate: CreateUserDTO = {
      firebase_uid: firebaseUser.uid,
      email,
      name,
      role: role || 'customer',
    };

    const newUserId = await dbWithAudit(creatorId, conn =>
      userRepository.create(conn, userToCreate)
    );
    const newUser = await userRepository.findById(newUserId);
    if (!newUser) throw new Error('Fallo crítico al crear el usuario en la base de datos.');

    return mapDbUserToUser(newUser);
  },

  /**
   * Actualiza un usuario desde el panel de administración.
   */
  async updateUserByAdmin(userId: number, data: Partial<User & { password?: string }>, editorId: number): Promise<User> {
    const user = await userRepository.findById(userId);
    if (!user) throw new Error("Usuario no encontrado.");

    const updatePayload: Partial<UpdateUserDTO & { password?: string }> = {
      name: data.name,
      email: data.email,
      phone: data.phone,
    };

    if (data.email && data.email !== user.email) {
      const existing = await userRepository.findByEmail(data.email);
      if (existing && existing.id !== userId) {
        throw new Error("El correo electrónico ya está en uso por otra cuenta.");
      }
      await getAuth().updateUser(user.firebase_uid, { email: data.email });
    }

    if (data.password) {
      await getAuth().updateUser(user.firebase_uid, { password: data.password });
    }

    await dbWithAudit(editorId, conn =>
      userRepository.update(conn, userId, updatePayload)
    );
    const updatedUser = await this.getUserById(userId);
    if(!updatedUser) throw new Error("No se pudo obtener el usuario actualizado.");
    
    return updatedUser;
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
    
    Object.keys(dataToUpdate).forEach(key => (dataToUpdate as any)[key] === undefined && delete (dataToUpdate as any)[key]);
    
    if (Object.keys(dataToUpdate).length > 0) {
      await dbWithAudit(userId, conn =>
        userRepository.update(conn, userId, dataToUpdate)
      );
    }

    const updatedUser = await this.getUserById(userId);
    if(!updatedUser) throw new Error("No se pudo obtener el usuario actualizado.");
    
    return updatedUser;
  },
  
  async addOrUpdateAddress(userId: number, address: Partial<Address>): Promise<User> {
    const addressData = { ...address, user_id: userId };
    
    await dbWithAudit(userId, (conn) => addressRepository.upsert(conn, addressData as Address & { user_id: number }));

    const updatedUser = await this.getUserById(userId);
    if (!updatedUser) throw new Error('No se pudo obtener el usuario actualizado.');
    
    return updatedUser;
  },

  async deleteAddress(userId: number, addressId: number): Promise<User> {
    await dbWithAudit(userId, (conn) => addressRepository.softDelete(conn, addressId));
    
    const updatedUser = await this.getUserById(userId);
    if (!updatedUser) throw new Error('No se pudo obtener el usuario actualizado.');
    
    return updatedUser;
  },

  /**
   * Realiza un borrado lógico de la cuenta de usuario.
   */
  async deleteUser(userId: number, deleterId: number): Promise<void> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error("Usuario no encontrado para eliminar.");
    }
    
    // Aquí puedes agregar validaciones, como verificar si el usuario tiene pedidos activos.
    
    await getAuth().updateUser(user.firebase_uid, { disabled: true });
    await dbWithAudit(deleterId, conn =>
      userRepository.softDelete(conn, userId)
    );
  },

  /**
   * Elimina en lote a los usuarios.
   */
  async bulkDeleteUsers(userIds: number[], deleterId: number): Promise<{ deletedCount: number, errors: string[] }> {
    let deletedCount = 0;
    const errors: string[] = [];

    for (const userId of userIds) {
        try {
            await this.deleteUser(userId, deleterId);
            deletedCount++;
        } catch (error: any) {
            console.error(`Error eliminando usuario ${userId}:`, error.message);
            errors.push(`Usuario ID ${userId}: ${error.message}`);
        }
    }
    return { deletedCount, errors };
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
