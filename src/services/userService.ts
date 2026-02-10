// src/services/userService.ts
import { userRepository } from '../repositories/userRepository';
import { addressRepository } from '../repositories/addressRepository';
import { loyaltyRepository } from '../repositories/loyaltyRepository';
import { mapDbUserToUser, mapDbAddressToAddress } from '../mappers/userMapper';
import type { User, CreateUserDTO, UpdateUserDTO, Address } from '@/lib/definitions';
import { getPublicUrlForPath } from '@/utils/file-utils';
import { saveProfilePicture } from './file.service';
// import { dbWithAudit } from '@/lib/db';
import { couponService } from './couponService';

const dbWithAudit = async <T>(userId: number, fn: () => Promise<T>): Promise<T> => fn();

export const userService = {

  async getAllUsersForAdmin(filters: { status: 'active' | 'deleted' | 'all', searchTerm: string, roles: string[], from?: string, to?: string }): Promise<User[]> {
    const dbUsers = await userRepository.findAllForAdmin(filters);
    const users = dbUsers.map(mapDbUserToUser);
    return users;
  },

  async loginUser(decodedToken: any): Promise<User> {
    const { uid } = decodedToken;
    const dbUser = await userRepository.findByFirebaseUid(uid);

    if (!dbUser || dbUser.is_deleted) {
      throw new Error('Usuario no encontrado o inactivo en nuestra base de datos.');
    }

    const user = await this.getUserById(dbUser.id);
    if (!user) throw new Error('No se pudieron obtener los detalles completos del usuario.');

    return user;
  },

  async registerUser(decodedToken: any, nameFromForm?: string): Promise<User> {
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

    const newUserId = await dbWithAudit(0, () => // 0 for system/self-registration
      userRepository.create(userToCreate)
    );
    const newUser = await userRepository.findById(newUserId);
    if (!newUser) throw new Error('Fallo crítico al crear el usuario en la base de datos.');

    return mapDbUserToUser(newUser);
  },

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

    const newUserId = await dbWithAudit(creatorId, () =>
      userRepository.create(userToCreate)
    );
    const newUser = await userRepository.findById(newUserId);
    if (!newUser) throw new Error('Fallo crítico al crear el usuario en la base de datos.');

    return mapDbUserToUser(newUser);
  },

  async updateUserByAdmin(userId: number, data: Partial<User & { password?: string }>, editorId: number): Promise<User> {
    const user = await userRepository.findById(userId);
    if (!user) throw new Error("Usuario no encontrado.");

    const updatePayload: Partial<User> = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: data.role
    };

    await dbWithAudit(editorId, () =>
      userRepository.update(userId, updatePayload)
    );
    const updatedUser = await this.getUserById(userId);
    if (!updatedUser) throw new Error("No se pudo obtener el usuario actualizado.");

    return updatedUser;
  },

  async getUserById(id: number): Promise<User | null> {
    const dbUser = await userRepository.findById(id);
    if (!dbUser) return null;

    const dbAddresses = await userRepository.findAddressesByUserId(id);
    const addresses = dbAddresses.map(mapDbAddressToAddress);
    const user = mapDbUserToUser(dbUser);
    user.addresses = addresses;

    if (user.profilePic) {
      user.profilePic = getPublicUrlForPath(user.profilePic);
    }

    return user;
  },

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
      await dbWithAudit(userId, () =>
        userRepository.update(userId, dataToUpdate)
      );
    }

    const updatedUser = await this.getUserById(userId);
    if (!updatedUser) throw new Error("No se pudo obtener el usuario actualizado.");

    return updatedUser;
  },

  async addOrUpdateAddress(userId: number, address: Partial<Address>): Promise<User> {
    const addressData = { ...address, user_id: userId };

    await dbWithAudit(userId, () => addressRepository.upsert(addressData as Address & { user_id: number }));

    const updatedUser = await this.getUserById(userId);
    if (!updatedUser) throw new Error('No se pudo obtener el usuario actualizado.');

    return updatedUser;
  },

  async deleteAddress(userId: number, addressId: number): Promise<User> {
    await dbWithAudit(userId, () => addressRepository.softDelete(addressId));

    const updatedUser = await this.getUserById(userId);
    if (!updatedUser) throw new Error('No se pudo obtener el usuario actualizado.');

    return updatedUser;
  },

  async deleteUser(userId: number, deleterId?: number): Promise<void> {
    const effectiveDeleterId = deleterId !== undefined ? deleterId : userId;
    
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error("Usuario no encontrado para eliminar.");
    }

    await dbWithAudit(effectiveDeleterId, () =>
      userRepository.softDelete(userId)
    );
  },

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

  async redeemLoyaltyPoints(userId: number, quantity: number): Promise<{ coupons_created: number, new_coupon_ids: number[] }> {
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
    
    const result = await dbWithAudit(userId, () => 
        loyaltyRepository.redeemPoints(userId, pointsNeeded)
    );

    const newCouponIds = (result.message || '').split(',').map(Number).filter(Boolean);

    return {
        coupons_created: result.coupons_created,
        new_coupon_ids: newCouponIds
    };
  },
};
