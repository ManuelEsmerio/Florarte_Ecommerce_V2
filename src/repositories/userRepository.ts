
// src/repositories/userRepository.ts
import { allUsers } from '@/lib/data/user-data';
import type { DbUser } from '@/lib/definitions';

export const userRepository = {
  async findAllForAdmin(filters: any) {
    return allUsers.filter(u => {
        if (filters.status === 'active') return !u.is_deleted;
        if (filters.status === 'deleted') return !!u.is_deleted;
        return true;
    }) as any[];
  },

  async findByFirebaseUid(uid: string) {
    return allUsers.find(u => u.uid === uid && !u.is_deleted) || null;
  },

  async findByEmail(email: string) {
    return allUsers.find(u => u.email === email && !u.is_deleted) || null;
  },
  
  async findById(id: number) {
    return allUsers.find(u => u.id === id && !u.is_deleted) || null;
  },

  async findAddressesByUserId(userId: number) {
    const user = allUsers.find(u => u.id === userId);
    return user?.addresses || [];
  },

  async create(data: any) {
    const newId = Math.max(...allUsers.map(u => u.id)) + 1;
    const newUser = { ...data, id: newId, created_at: new Date().toISOString() };
    allUsers.push(newUser);
    return newId;
  },

  async update(id: number, data: any) {
    const user = allUsers.find(u => u.id === id);
    if (user) Object.assign(user, data);
  },
  
  async softDelete(id: number) {
    const user = allUsers.find(u => u.id === id);
    if (user) user.is_deleted = true;
  },
};
