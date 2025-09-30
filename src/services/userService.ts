// src/services/userService.ts
import { userRepository } from '@/repositories/userRepository';
import { addressRepository } from '@/repositories/addressRepository';
import { loyaltyRepository } from '@/lib/repositories/loyaltyRepository';
import { mapDbUserToUser } from '@/mappers/userMapper';
import type { User, CreateUserDTO, UpdateUserDTO, Address } from '@/lib/definitions';
import { DecodedIdToken } from 'firebase-admin/auth';
import { getPublicUrlForPath } from '@/utils/file-utils';
import { saveProfilePicture } from './file.service';
import { dbWithAudit } from '@/lib/db';
import { couponService } from './couponService';

export const userService = {

  /**
   * Obtiene todos los usuarios para el panel de administración, aplicando filtros.
   */
  async getAllUsersForAdmin(filters: { status: 'active' | 'deleted' | 'all', searchTerm: string, roles: string[], from?: string, to?: string }): Promise<User[]> {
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

    const user = await this.getUserById(dbUser.id);
    if (!user) throw new Error('No se pudieron obtener los detalles completos del usuario.');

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
  async createUserByAdmin(data: CreateUserDTO, creatorId: number): Promise<User> {
    const { email, name, role, firebase_uid, profile_pic_url } = data;

    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error(`El correo ${email} ya está en uso.`);
    }

    const userToCreate: CreateUserDTO = {
      firebase_uid,
      email,
      name,
      role: role || 'customer',
      profile_pic_url: profile_pic_url || null,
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

    const updatePayload: Partial<User> = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: data.role
    };

    await dbWithAudit(editorId, conn =>
      userRepository.update(conn, userId, updatePayload)
    );
    const updatedUser = await this.getUserById(userId);
    if (!updatedUser) throw new Error("No se pudo obtener el usuario actualizado.");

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

    if (user.profilePic) {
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
    }

    let publicProfileUrl: string | undefined = undefined;
    if (data.profilePic && data.profilePic.startsWith('data:image')) {
      const base64Data = data.profilePic.split(',')[1];
      const buffer = Buffer.from(base64Data, 'base64');
      // Create a "fake" file object for saveProfilePicture
      const file = {
        arrayBuffer: () => Promise.resolve(buffer),
        name: `profile-${userId}.webp`,
        type: 'image/webp'
      } as any as File;
      publicProfileUrl = await saveProfilePicture(file, userId);
    }

    const dataToUpdate: Partial<UpdateUserDTO & { profile_pic_url?: string }> = {
      name: data.name,
      email: data.email,
      phone: data.phone,
    };

    if (publicProfileUrl) {
      dataToUpdate.profile_pic_url = publicProfileUrl;
    }

    Object.keys(dataToUpdate).forEach(key => (dataToUpdate as UpdateUserDTO)[key as keyof UpdateUserDTO] === undefined && delete (dataToUpdate as UpdateUserDTO)[key as keyof UpdateUserDTO]);

    if (Object.keys(dataToUpdate).length > 0) {
      await dbWithAudit(userId, conn =>
        userRepository.update(conn, userId, dataToUpdate)
      );
    }

    const updatedUser = await this.getUserById(userId);
    if (!updatedUser) throw new Error("No se pudo obtener el usuario actualizado.");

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
  async deleteUser(userId: number, deleterId?: number): Promise<void> {
    const effectiveDeleterId = deleterId !== undefined ? deleterId : userId;
    
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error("Usuario no encontrado para eliminar.");
    }

    await dbWithAudit(effectiveDeleterId, conn =>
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
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        console.error(`Error eliminando usuario ${userId}:`, errorMsg);
        errors.push(`Usuario ID ${userId}: ${errorMsg}`);
      }
    }
    return { deletedCount, errors };
  },

  async redeemLoyaltyPoints(userId: number, quantity: number): Promise<void> {
    if (quantity < 1) {
      throw new Error("La cantidad de cupones a canjear debe ser al menos 1.");
    }

    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error("Usuario no encontrado.");
    }

    const pointsNeeded = quantity * 3000;
    if (user.loyalty_points < pointsNeeded) {
      throw new Error("No tienes suficientes puntos para este canje.");
    }
    
    const newCouponsData = [];
    for (let i = 0; i < quantity; i++) {
        newCouponsData.push({
            description: "Cupón de $200 por canje de puntos de lealtad.",
            discount_type: "fixed",
            discount_value: 200,
            scope: "global",
            user_ids: [userId]
        });
    }

    await dbWithAudit(userId, async (conn) => {
        await loyaltyRepository.redeemPoints(conn, userId, pointsNeeded, `Canje de ${quantity} cupón(es)`);
        for (const couponData of newCouponsData) {
            await couponService.createCoupon(couponData, userId, conn);
        }
    });
  },
};
