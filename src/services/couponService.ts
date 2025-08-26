// src/services/couponService.ts
import { couponRepository } from '@/repositories/couponRepository';
import { userRepository } from '@/repositories/userRepository';
import { mapDbCouponToCoupon } from '@/mappers/couponMapper';
import type { Coupon, DbCoupon } from '@/lib/definitions';
import { z } from 'zod';
import { dbWithAudit } from '@/lib/db';

const couponSchema = z.object({
  code: z.string().min(3).max(50),
  description: z.string().min(10),
  discount_type: z.enum(['percentage', 'fixed']),
  discount_value: z.number().positive(),
  validity: z.object({
    from: z.string().datetime(),
    to: z.string().datetime().nullable(),
  }),
  scope: z.enum(['global', 'users', 'categories', 'products']),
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

    // This part is inefficient and should be optimized in a real app
    const userIds = dbCoupons
      .map(c => {
        // Asumiendo que el user_id se guarda en una tabla de N:N como cupon_user
        // Esta lógica necesita ser adaptada al nuevo schema.
        // Por ahora, lo dejaremos así, pero es un punto a mejorar.
        return null; 
      })
      .filter((id): id is number => id !== null);

    let users: any[] = [];
    if (userIds.length > 0) {
      const userPromises = userIds.map(id => userRepository.findById(id));
      users = await Promise.all(userPromises);
    }
    
    const coupons = dbCoupons.map(coupon => {
        // Lógica para encontrar el cliente asociado necesitará cambiar.
        const customer = null; // users.find(u => u?.id === coupon.user_id);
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
        valid_until: data.validity.to ? new Date(data.validity.to) : null,
        scope: data.scope,
        max_uses: data.max_uses || null,
        uses_count: 0
    };

    const newId = await dbWithAudit(creatorId, conn => 
      couponRepository.create(conn, dbData)
    );

    const newDbCoupon = await couponRepository.findById(newId);
    if (!newDbCoupon) throw new Error('Error al crear el cupón.');

    return mapDbCouponToCoupon(newDbCoupon, null);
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
        valid_until: data.validity.to ? new Date(data.validity.to) : null,
        max_uses: data.max_uses === '' ? null : data.max_uses
    };
    
    delete (dbData as any).validity;

    await dbWithAudit(editorId, conn =>
      couponRepository.update(conn, id, dbData)
    );

    const updatedDbCoupon = await couponRepository.findById(id);
    if (!updatedDbCoupon) throw new Error('Error al actualizar el cupón.');
    
    return mapDbCouponToCoupon(updatedDbCoupon, null);
  },
  
  async deleteCoupon(id: number, deleterId: number): Promise<boolean> {
    return dbWithAudit(deleterId, conn => 
      couponRepository.delete(conn, id)
    );
  },
  
  async bulkDeleteCoupons(ids: number[], deleterId: number): Promise<number> {
    return dbWithAudit(deleterId, conn =>
      couponRepository.bulkDelete(conn, ids)
    );
  }
};
