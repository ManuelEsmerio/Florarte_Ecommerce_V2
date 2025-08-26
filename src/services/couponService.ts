
// src/services/couponService.ts
import { couponRepository } from '@/repositories/couponRepository';
import { userRepository } from '@/repositories/userRepository';
import { mapDbCouponToCoupon } from '@/mappers/couponMapper';
import type { Coupon, DbCoupon, CouponScope } from '@/lib/definitions';
import { z } from 'zod';
import db, { dbWithAudit } from '@/lib/db';
import { couponProductRepository } from '@/repositories/couponProductRepository';
import { couponCategoryRepository } from '@/repositories/couponCategoryRepository';
import { couponUserRepository } from '@/repositories/couponUserRepository';


type GetAllParams = {
  search: string;
  status: string[];
  page: number;
  limit: number;
  withDetails?: boolean;
};

export const couponService = {
  async getAllCoupons({ search, status, page, limit, withDetails = false }: GetAllParams) {
    const [dbCoupons, total] = await Promise.all([
      couponRepository.findAll({ search, status, page, limit }),
      couponRepository.countAll({ search, status }),
    ]);

    const coupons = await Promise.all(dbCoupons.map(async (dbCoupon) => {
        const coupon = mapDbCouponToCoupon(dbCoupon);
        if(withDetails) {
            coupon.details = {};
            if(coupon.scope === 'users') coupon.details.users = await couponRepository.findRelatedUsers(coupon.id);
            if(coupon.scope === 'products') coupon.details.products = await couponRepository.findRelatedProducts(coupon.id);
            if(coupon.scope === 'categories') coupon.details.categories = await couponRepository.findRelatedCategories(coupon.id);
        }
        return coupon;
    }));

    return { coupons, total };
  },

  async getCouponById(id: number): Promise<Coupon | null> {
    const dbCoupon = await couponRepository.findById(id);
    if (!dbCoupon) return null;

    const coupon = mapDbCouponToCoupon(dbCoupon);
    coupon.details = {};
    if(coupon.scope === 'users') coupon.details.users = await couponRepository.findRelatedUsers(id);
    if(coupon.scope === 'products') coupon.details.products = await couponRepository.findRelatedProducts(id);
    if(coupon.scope === 'categories') coupon.details.categories = await couponRepository.findRelatedCategories(id);

    return coupon;
  },

  async createCoupon(data: any, creatorId: number): Promise<Coupon> {
    const existing = await couponRepository.findByCode(data.code);
    if(existing) {
        throw new Error('Ya existe un cupón con este código.');
    }
    
    const dbData = {
        code: data.code,
        description: data.description,
        discount_type: data.discount_type,
        discount_value: data.discount_value,
        valid_from: new Date(data.validity.from),
        valid_until: data.noExpiry ? null : (data.validity.to ? new Date(data.validity.to) : null),
        scope: data.scope,
        max_uses: data.max_uses || null,
    };

    const newId = await dbWithAudit(creatorId, async conn => {
        const id = await couponRepository.create(conn, dbData);
        if (data.scope === 'users' && data.user_ids?.length > 0) {
            await couponUserRepository.sync(conn, id, data.user_ids);
        }
        if (data.scope === 'products' && data.product_ids?.length > 0) {
            await couponProductRepository.sync(conn, id, data.product_ids);
        }
        if (data.scope === 'categories' && data.category_ids?.length > 0) {
            await couponCategoryRepository.sync(conn, id, data.category_ids);
        }
        return id;
    });

    const newDbCoupon = await couponRepository.findById(newId);
    if (!newDbCoupon) throw new Error('Error al crear el cupón.');

    return mapDbCouponToCoupon(newDbCoupon);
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

    const dbData = {
        code: data.code,
        description: data.description,
        discount_type: data.discount_type,
        discount_value: data.discount_value,
        valid_from: data.validity.from ? new Date(data.validity.from) : new Date(existing.valid_from),
        valid_until: data.noExpiry ? null : (data.validity?.to ? new Date(data.validity.to) : null),
        scope: data.scope,
        max_uses: data.max_uses === '' ? null : data.max_uses
    };
    
    await dbWithAudit(editorId, async conn => {
        await couponRepository.update(conn, id, dbData);
        await couponUserRepository.sync(conn, id, data.scope === 'users' ? data.user_ids : []);
        await couponProductRepository.sync(conn, id, data.scope === 'products' ? data.product_ids : []);
        await couponCategoryRepository.sync(conn, id, data.scope === 'categories' ? data.category_ids : []);
    });

    const updatedDbCoupon = await this.getCouponById(id);
    if (!updatedDbCoupon) throw new Error('Error al actualizar el cupón.');
    
    return updatedDbCoupon;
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
