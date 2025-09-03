// src/services/couponService.ts
import { couponRepository } from '@/repositories/couponRepository';
import { mapDbCouponToCoupon } from '@/mappers/couponMapper';
import type { Coupon } from '@/lib/definitions';
import { dbWithAudit } from '@/lib/db';

type GetAllParams = {
  search: string;
  status: string[];
  page: number;
  limit: number;
  withDetails?: boolean;
};

type ValidateCouponParams = {
  couponCode: string;
  userId: number | null;
  sessionId: string | null;
}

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
    const params = {
        p_code: data.code,
        p_description: data.description,
        p_discount_type: data.discount_type,
        p_discount_value: data.discount_value,
        p_scope: data.scope,
        p_max_uses: data.max_uses === '' || data.max_uses === null || data.max_uses === 0 ? null : Number(data.max_uses),
        p_valid_from: data.validity.from ? new Date(data.validity.from) : new Date(),
        p_valid_until: data.noExpiry ? null : (data.validity.to ? new Date(data.validity.to) : null),
        p_user_ids_csv: data.user_ids?.join(',') || null,
        p_category_ids_csv: data.category_ids?.join(',') || null,
        p_product_ids_csv: data.product_ids?.join(',') || null,
    };
      
    const newId = await dbWithAudit(creatorId, async conn => {
        return couponRepository.create(conn, params);
    });

    const newCoupon = await this.getCouponById(newId);
    if (!newCoupon) throw new Error('Error al crear el cupón.');

    return newCoupon;
  },
  
  async updateCoupon(id: number, data: any, editorId: number): Promise<Coupon> {
    const params = {
        p_coupon_id: id,
        p_code: data.code,
        p_description: data.description,
        p_discount_type: data.discount_type,
        p_discount_value: data.discount_value,
        p_scope: data.scope,
        p_max_uses: data.max_uses === '' || data.max_uses === null || data.max_uses === 0 ? null : Number(data.max_uses),
        p_valid_from: data.validity.from ? new Date(data.validity.from) : new Date(),
        p_valid_until: data.noExpiry ? null : (data.validity.to ? new Date(data.validity.to) : null),
        p_user_ids_csv: data.user_ids?.join(',') || null,
        p_category_ids_csv: data.category_ids?.join(',') || null,
        p_product_ids_csv: data.product_ids?.join(',') || null,
    };

    await dbWithAudit(editorId, async conn => {
        await couponRepository.update(conn, params);
    });

    const updatedCoupon = await this.getCouponById(id);
    if (!updatedCoupon) throw new Error('Error al actualizar el cupón.');
    
    return updatedCoupon;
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
  },

  async validateCouponForCart({ couponCode, userId, sessionId }: ValidateCouponParams) {
    const result = await couponRepository.validateForCart({
      couponCode,
      userId,
      sessionId,
      includeComplements: 0, // Por defecto, no aplicar descuento a complementos
    });

    if (result.result <= 0) {
      throw new Error(result.message);
    }
    
    // El SP ya hizo toda la validación, solo necesitamos el cupón para la UI.
    const coupon = await this.getCouponById(result.coupon_id);
    if (!coupon) {
      throw new Error("El cupón validado no pudo ser encontrado.");
    }
    
    return {
      coupon,
      eligibleSubtotal: result.eligibleSubtotal,
      appliedAmount: result.appliedAmount,
    };
  }
};
