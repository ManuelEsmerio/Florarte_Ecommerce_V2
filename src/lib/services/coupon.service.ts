

import db from '../db';
import type { Coupon, CouponStatus, DiscountType } from '../coupon-data';
import { getCouponStatus } from '../business-logic/coupon-logic';

export const couponService = {
  getAll: async (options: {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    search?: string;
    status?: string[];
  }): Promise<{ coupons: Coupon[]; total: number }> => {
    const {
      page = 1,
      limit = 10,
      sortBy = 'id',
      sortOrder = 'desc',
      search,
      status,
    } = options;
    const offset = (page - 1) * limit;

    let baseQuery = `
      FROM coupons c
      LEFT JOIN users u ON c.user_id = u.id
      WHERE c.is_deleted = 0
    `;
    const params: (string | number | string[])[] = [];

    if (search) {
      baseQuery += ' AND (c.code LIKE ? OR c.description LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }
    
    if (status && status.length > 0) {
      const statusConditions = status.map(s => {
        if (s === 'vencido') return `(NOW() > c.valid_until AND (c.max_uses IS NULL OR c.uses_count < c.max_uses))`;
        if (s === 'utilizado') return `(c.max_uses IS NOT NULL AND c.uses_count >= c.max_uses)`;
        if (s === 'vigente') return `(NOW() <= c.valid_until AND (c.max_uses IS NULL OR c.uses_count < c.max_uses))`;
        return '';
      }).filter(Boolean).join(' OR ');

      if (statusConditions) {
        baseQuery += ` AND (${statusConditions})`
      }
    }

    const [countRows] = await db.query(`SELECT COUNT(c.id) as total ${baseQuery}`, params);
    const total = (countRows as any)[0].total;

    const validSortColumns = ['code', 'discount_value', 'valid_until', 'id'];
    const safeSortBy = validSortColumns.includes(sortBy) ? sortBy : 'id';
    const safeSortOrder = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    
    const dataQuery = `
      SELECT 
        c.id, c.code, c.description, c.discount_type, c.discount_value, c.valid_from, 
        c.valid_until, c.scope, c.max_uses, c.uses_count,
        c.user_id, CONCAT(u.first_name, ' ', u.last_name) as customerName,
        c.created_by, c.updated_by
      ${baseQuery}
      ORDER BY ${safeSortBy} ${safeSortOrder}
      LIMIT ? OFFSET ?
    `;

    const [rows] = await db.query(dataQuery, [...params, limit, offset]);
    
    const coupons = (rows as any[]).map((row: any) => ({
       ...row,
       valid_from: new Date(row.valid_from).toISOString(),
       valid_until: new Date(row.valid_until).toISOString(),
       status: getCouponStatus(row)
     })) as Coupon[];
     
     return { coupons, total };
  },
  
  getById: async (id: number): Promise<Coupon | null> => {
     const [rows] = await db.query(`
        SELECT c.*, CONCAT(u.first_name, ' ', u.last_name) as customerName
        FROM coupons c
        LEFT JOIN users u ON c.user_id = u.id
        WHERE c.id = ? AND c.is_deleted = 0
     `, [id]);
     if ((rows as any).length === 0) return null;
     const row = (rows as any)[0];
     return {
         ...row,
         valid_from: new Date(row.valid_from).toISOString(),
         valid_until: new Date(row.valid_until).toISOString(),
         status: getCouponStatus(row)
     } as Coupon;
  },

  create: async (data: any, actorId: number): Promise<Coupon> => {
    const connection = await db.getConnection();
    await connection.beginTransaction();
    try {
        await connection.query('SET @current_user_id = ?', [actorId]);
        const { code, description, discount_type, discount_value, valid_from, valid_until, scope, max_uses, user_id } = data;
        
        const couponQuery = `
            INSERT INTO coupons (code, description, discount_type, discount_value, valid_from, valid_until, scope, max_uses, user_id) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const [result] = await connection.query(couponQuery, [code, description, discount_type, discount_value, valid_from, valid_until, scope, max_uses || null, user_id || null]);
        const couponId = (result as any).insertId;
        
        await connection.query('SET @current_user_id = NULL');
        await connection.commit();
        return (await couponService.getById(couponId))!;

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
  },

  update: async (id: number, data: any, actorId: number): Promise<Coupon | null> => {
    const connection = await db.getConnection();
    await connection.beginTransaction();
    try {
        await connection.query('SET @current_user_id = ?', [actorId]);
        const { code, description, discount_type, discount_value, valid_from, valid_until, scope, max_uses, user_id } = data;

        const [currentCouponRows] = await connection.query('SELECT user_id FROM coupons WHERE id = ?', [id]);
        if ((currentCouponRows as any[]).length === 0) {
            throw new Error('Cupón no encontrado.');
        }
        const currentCoupon = (currentCouponRows as any)[0];
        
        const finalUserId = user_id !== undefined ? user_id : currentCoupon.user_id;

        const query = `
            UPDATE coupons 
            SET code = ?, description = ?, discount_type = ?, discount_value = ?, valid_from = ?, valid_until = ?, scope = ?, max_uses = ?, user_id = ?
            WHERE id = ?
        `;
        await connection.query(query, [
            code, description, discount_type, discount_value, valid_from, valid_until, 
            scope, max_uses || null, finalUserId, id
        ]);

        await connection.query('SET @current_user_id = NULL');
        await connection.commit();
        return await couponService.getById(id);

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
  },

  delete: async (id: number, actorId: number): Promise<boolean> => {
    const connection = await db.getConnection();
    await connection.beginTransaction();
    try {
      await connection.query('SET @current_user_id = ?', [actorId]);
      const [result] = await connection.query('UPDATE coupons SET is_deleted = 1, deleted_at = NOW() WHERE id = ?', [id]);
      await connection.query('SET @current_user_id = NULL');
      await connection.commit();
      return (result as any).affectedRows > 0;
    } catch(error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  bulkDelete: async (ids: number[], actorId: number): Promise<number> => {
    if (!ids || ids.length === 0) return 0;
  
    const connection = await db.getConnection();
    await connection.beginTransaction();
    try {
      await connection.query('SET @current_user_id = ?', [actorId]);
  
      const placeholders = ids.map(() => '?').join(',');
      const query = `UPDATE coupons SET is_deleted = 1, deleted_at = NOW() WHERE id IN (${placeholders}) AND is_deleted = 0`;

      const [result] = await connection.query(query, ids);
  
      await connection.query('SET @current_user_id = NULL');
      await connection.commit();
      
      // Return the number of rows that were actually changed.
      return (result as any).changedRows;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  getAvailableCoupons: async (userId: number): Promise<Coupon[]> => {
    const query = `
      SELECT 
        c.id, c.code, c.description, c.discount_type, c.discount_value, c.valid_from, 
        c.valid_until, c.max_uses, c.uses_count, c.scope
      FROM coupons c
      WHERE 
        c.is_deleted = 0
        AND c.scope = 'specific' AND c.user_id = ?
      ORDER BY c.valid_until DESC
    `;
    
    try {
      const [rows] = await db.query(query, [userId]);
      
      return (rows as any[]).map(row => ({
        ...row,
        status: getCouponStatus(row),
        discount_value: Number(row.discount_value),
        valid_from: new Date(row.valid_from).toISOString(),
        valid_until: new Date(row.valid_until).toISOString(),
      })) as Coupon[];
    } catch (error) {
      console.error('Error fetching available coupons:', error);
      throw new Error('Could not retrieve coupons from the database.');
    }
  },

  validateCoupon: async (couponIdentifier: number | string, userId: number): Promise<Coupon | null> => {
    const query = `SELECT * FROM coupons WHERE (id = ? OR code = ?) AND is_deleted = 0`;
    
    const [rows] = await db.query(query, [couponIdentifier, couponIdentifier]);

    if ((rows as any[]).length === 0) {
      return null;
    }

    const coupon: Coupon = (rows as any)[0];
    
    // Check status
    const status = getCouponStatus(coupon);
    if (status !== 'vigente') {
      return null;
    }

    // Check scope
    if (coupon.scope === 'specific' && coupon.user_id !== userId) {
      return null;
    }

    // If all checks pass, return the coupon
    return {
        ...coupon,
        discount_value: Number(coupon.discount_value),
        valid_from: new Date(coupon.valid_from).toISOString(),
        valid_until: new Date(coupon.valid_until).toISOString(),
        status,
     } as Coupon;
  },

  incrementUseCount: async (couponId: number, connection?: any): Promise<void> => {
    const conn = connection || db;
    const query = 'UPDATE coupons SET uses_count = uses_count + 1 WHERE id = ?';
    await conn.query(query, [couponId]);
  },

  decrementUseCount: async (couponId: number, connection?: any): Promise<void> => {
    const conn = connection || db;
    // Ensure we don't go below zero
    const query = 'UPDATE coupons SET uses_count = GREATEST(0, uses_count - 1) WHERE id = ?';
    await conn.query(query, [couponId]);
  }
};
