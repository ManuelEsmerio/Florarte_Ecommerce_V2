// src/services/couponService.ts
import { couponRepository } from '@/repositories/couponRepository';
import { userRepository } from '@/repositories/userRepository';
import { mapDbCouponToCoupon } from '@/mappers/couponMapper';
import type { Coupon, DbCoupon } from '@/lib/definitions';
import { z } from 'zod';
import db from '@/lib/db';

const couponSchema = z.object({
  code: z.string().min(3).max(50),
  description: z.string().min(10),
  discount_type: z.enum(['percentage', 'fixed']),
  discount_value: z.number().positive(),
  validity: z.object({
    from: z.string().datetime(),
    to: z.string().datetime(),
  }),
  scope: z.enum(['global', 'specific_user']),
  user_id: z.number().optional().nullable(),
  max_uses: z.number().int().min(0).optional().nullable(),
});

type GetAllParams = {
  search: string;
  status: string[];
  page: number;
  limit: number;
};

export const couponService = {
  async getAllCoupons({ search, status, page, limit }: GetAllParams) {
    const [dbCoupons, total] = await Promise.all([
      couponRepository.findAll({ search, status, page, limit }),
      couponRepository.countAll({ search, status }),
    ]);

    const userIds = dbCoupons
        .map(c => c.user_id)
        .filter((id): id is number => id !== null);

    let users: any[] = [];
    if (userIds.length > 0) {
      // Deberíamos tener un método `findByIds` para eficiencia.
      // Por ahora, lo hacemos individualmente.
      const userPromises = userIds.map(id => userRepository.findById(id));
      users = await Promise.all(userPromises);
    }
    
    const coupons = dbCoupons.map(coupon => {
        const customer = users.find(u => u?.id === coupon.user_id);
        return mapDbCouponToCoupon(coupon, customer);
    });

    return { coupons, total };
  },

  async createCoupon(data: any, creatorId: number): Promise<Coupon> {
    const existing = await couponRepository.findByCode(data.code);
    if(existing) {
        throw new Error('Ya existe un cupón con este código.');
    }
    
    const dbData: Omit<DbCoupon, 'id' | 'created_at' | 'updated_at'> = {
        code: data.code,
        description: data.description,
        discount_type: data.discount_type,
        discount_value: data.discount_value,
        valid_from: new Date(data.validity.from),
        valid_until: new Date(data.validity.to),
        scope: data.scope,
        max_uses: data.max_uses || null,
        user_id: data.user_id || null,
        uses_count: 0
    };

    const newId = await db.executeWithAudit(creatorId, conn => 
      couponRepository.create(dbData, conn)
    );

    const newDbCoupon = await couponRepository.findById(newId);
    if (!newDbCoupon) throw new Error('Error al crear el cupón.');

    const customer = newDbCoupon.user_id ? await userRepository.findById(newDbCoupon.user_id) : null;
    return mapDbCouponToCoupon(newDbCoupon, customer);
  },
  
  async updateCoupon(id: number, data: any, editorId: number): Promise<Coupon> {
    const existing = await couponRepository.findById(id);
    if (!existing) throw new Error('Cupón no encontrado.');

    if (data.code && data.code !== existing.code) {
      const another = await couponRepository.findByCode(data.code);
      if(another && another.id !== id) {
        throw new Error('Ya existe otro cupón con este código.');
      }
    }

    const dbData: Partial<DbCoupon> = {
        ...data,
        valid_from: data.validity ? new Date(data.validity.from) : undefined,
        valid_until: data.validity ? new Date(data.validity.to) : undefined,
        max_uses: data.max_uses === '' ? null : data.max_uses
    };
    
    delete (dbData as any).validity;

    await db.executeWithAudit(editorId, conn =>
      couponRepository.update(id, dbData, conn)
    );

    const updatedDbCoupon = await couponRepository.findById(id);
    if (!updatedDbCoupon) throw new Error('Error al actualizar el cupón.');

    const customer = updatedDbCoupon.user_id ? await userRepository.findById(updatedDbCoupon.user_id) : null;
    return mapDbCouponToCoupon(updatedDbCoupon, customer);
  },
  
  async deleteCoupon(id: number, deleterId: number): Promise<boolean> {
    return db.executeWithAudit(deleterId, conn => 
      couponRepository.delete(id, conn)
    );
  },
  
  async bulkDeleteCoupons(ids: number[], deleterId: number): Promise<number> {
    return db.executeWithAudit(deleterId, conn =>
      couponRepository.bulkDelete(ids, conn)
    );
  }
};
